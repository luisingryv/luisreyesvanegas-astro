// Un turno de la conversación: guarda lo que escribió el visitante, le pregunta a la API de Claude,
// va mandando la respuesta al chat y guarda lo que Mei contestó. No depende de Astro: recibe la
// base y el cliente, para poder probarlo con un servidor de mentira.
import Anthropic from '@anthropic-ai/sdk';
import type { ConversacionMei } from '../../../db/schema';
import { MAX_TOKENS, MAX_VUELTAS } from '../../config/mei';
import type { Db } from '../db/cliente';
import { guardarMensaje, mensajesDe, sumarConsumo } from '../db/mei';
import { corregir } from './formato';
import { entradaContacto, entradaDuda, HERRAMIENTAS, type DatosContacto } from './herramientas';
import { armarHistoria } from './historia';
import { RESPALDO } from './textos';

type Mensaje = Anthropic.Beta.Messages.BetaMessageParam;
type Bloque = Anthropic.Beta.Messages.BetaContentBlock;
type Respuesta = Anthropic.Beta.Messages.BetaMessage;

/** Lo que recibe el chat, una línea JSON por evento. */
export type EventoMei =
  | { t: 'clave'; clave: string }
  | { t: 'texto'; v: string }
  /** Lo escrito en este turno no vale: se borra y sigue lo que venga. */
  | { t: 'limpiar' }
  | { t: 'contacto'; datos: DatosContacto }
  | { t: 'fin'; n: number; quedan: number }
  | { t: 'error'; motivo: string };

export interface Turno {
  db: Db;
  cliente: Anthropic;
  modelo: string;
  instrucciones: string;
  conversacion: ConversacionMei;
  texto: string;
  /** Avisos del sitio para este mensaje: la página y la fecha en el primero, el globito tocado. */
  contexto?: string;
  emitir: (evento: EventoMei) => void;
  ahora?: () => Date;
}

function pedir(
  { cliente, modelo, instrucciones }: Turno,
  messages: Mensaje[],
  alEscribir: (texto: string) => void,
): Promise<Respuesta> {
  // Cuando los filtros rechazan un mensaje, no todos los modelos tienen uno de respaldo.
  const conRespaldo = !modelo.startsWith('claude-haiku');
  const stream = cliente.beta.messages.stream({
    model: modelo,
    max_tokens: MAX_TOKENS,
    system: [{ type: 'text', text: instrucciones, cache_control: { type: 'ephemeral' } }],
    // La conversación también queda en caché de un mensaje al siguiente.
    cache_control: { type: 'ephemeral' },
    tools: HERRAMIENTAS,
    messages,
    // Si las instrucciones cambian a mitad de una conversación (una corrección de Luis, un
    // despliegue), la API descarta el razonamiento anterior en lugar de rechazar el mensaje.
    thinking: { type: 'adaptive', block_binding: { prefix_mismatch_behavior: 'drop_block' } },
    output_config: { effort: 'low' },
    betas: [
      'thinking-binding-controls-2026-08-01',
      ...(conRespaldo ? ['server-side-fallback-2026-07-01' as const] : []),
    ],
    ...(conRespaldo && { fallbacks: 'default' as const }),
  });
  stream.on('text', alEscribir);
  return stream.finalMessage();
}

/**
 * Si un modelo de respaldo terminó la respuesta, lo que razonó o intentó usar el primero no se
 * reenvía; el resto vuelve igual.
 */
export function paraReenviar(contenido: Bloque[]): Bloque[] {
  const corte = contenido.findLastIndex((b) => b.type === 'fallback');
  if (corte < 0) return contenido;
  return contenido.filter(
    (b, i) => i >= corte || !['thinking', 'redacted_thinking', 'tool_use'].includes(b.type),
  );
}

const textoDe = (contenido: Bloque[]) =>
  corregir(contenido.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('')).trim();

/**
 * Lanza el error de la API si no hubo respuesta; el mensaje del visitante ya quedó guardado.
 * Devuelve el número de la respuesta en la conversación (la primera es 1).
 */
export async function responder(turno: Turno): Promise<{ n: number; texto: string; fin: string }> {
  const { db, conversacion, emitir } = turno;
  const ahora = turno.ahora ?? (() => new Date());
  const respaldo = RESPALDO[conversacion.idioma];

  if (turno.contexto) {
    await guardarMensaje(db, conversacion.id, { rol: 'sistema', texto: turno.contexto }, ahora());
  }
  await guardarMensaje(db, conversacion.id, { rol: 'visitante', texto: turno.texto }, ahora());

  const filas = await mensajesDe(db, conversacion.id);
  const historia = armarHistoria(filas);
  const n = filas.filter((f) => f.rol === 'mei').length + 1;
  /** Lo que este turno agrega al historial. */
  const nuevos: Mensaje[] = [];
  const partes: string[] = [];
  let fin = 'end_turn';
  let duda: string | null = null;
  let contacto = false;
  let reintentos = 0;

  for (let vuelta = 0; vuelta < MAX_VUELTAS; vuelta++) {
    let respuesta: Respuesta;
    // Lo que escribe después de usar una herramienta va en otro párrafo.
    let separador = partes.length > 0 ? '\n\n' : '';
    try {
      respuesta = await pedir(turno, [...historia, ...nuevos], (v) => {
        emitir({ t: 'texto', v: separador + v });
        separador = '';
      });
    } catch (error) {
      // Los errores de la API suben; un corte a mitad de la respuesta se intenta una vez más.
      if (error instanceof Anthropic.APIError || reintentos++ >= 1) throw error;
      emitir({ t: 'limpiar' });
      if (partes.length > 0) emitir({ t: 'texto', v: partes.join('\n\n') });
      vuelta--;
      continue;
    }
    await sumarConsumo(db, conversacion.id, respuesta.model, {
      entrada: respuesta.usage.input_tokens,
      salida: respuesta.usage.output_tokens,
      cacheLeidos: respuesta.usage.cache_read_input_tokens ?? 0,
      cacheEscritos: respuesta.usage.cache_creation_input_tokens ?? 0,
    });

    fin = respuesta.stop_reason ?? 'end_turn';
    const contenido = paraReenviar(respuesta.content);
    const usos = contenido.filter((b) => b.type === 'tool_use');
    const texto = textoDe(contenido);

    // Rechazada por los filtros, o cortada en medio de una herramienta: no se usa ni se reenvía.
    if (fin === 'refusal' || (fin !== 'tool_use' && usos.length > 0)) {
      emitir({ t: 'limpiar' });
      const frase = fin === 'refusal' ? respaldo.rechazo : respaldo.vacio;
      emitir({ t: 'texto', v: frase });
      await guardarMensaje(db, conversacion.id, { rol: 'mei', texto: frase, fin, duda }, ahora());
      return { n, texto: frase, fin };
    }

    if (texto) partes.push(texto);
    // Una respuesta que solo trae razonamiento no se puede reenviar.
    if (texto || usos.length > 0) {
      nuevos.push({ role: 'assistant', content: contenido as Mensaje['content'] } as Mensaje);
    }
    if (usos.length === 0) break;

    const resultados: Anthropic.Beta.Messages.BetaToolResultBlockParam[] = usos.map((uso) => {
      const resultado = (content: string, is_error = false) => ({
        type: 'tool_result' as const,
        tool_use_id: uso.id,
        content,
        ...(is_error && { is_error }),
      });
      if (uso.name === 'mostrar_contacto') {
        const datos = entradaContacto.safeParse(uso.input);
        if (!datos.success)
          return resultado('El resumen llegó incompleto. Inténtalo otra vez.', true);
        contacto = true;
        emitir({ t: 'contacto', datos: datos.data });
        return resultado(
          'El formulario quedó abierto debajo de tu mensaje. La persona todavía no lo ha enviado.',
        );
      }
      if (uso.name === 'anotar_duda') {
        const datos = entradaDuda.safeParse(uso.input);
        if (!datos.success) return resultado('La pregunta llegó incompleta.', true);
        duda = datos.data.pregunta;
        return resultado('Anotada para Luis.');
      }
      return resultado('Esa herramienta no existe.', true);
    });
    nuevos.push({ role: 'user', content: resultados });
  }

  let texto = partes.join('\n\n');
  if (!texto) {
    texto = contacto ? respaldo.contacto : respaldo.vacio;
    emitir({ t: 'texto', v: texto });
  }
  await guardarMensaje(
    db,
    conversacion.id,
    { rol: 'mei', texto, bloques: nuevos, fin, duda },
    ahora(),
  );
  return { n, texto, fin };
}
