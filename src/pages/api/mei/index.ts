// El chat de Mei con los visitantes.
// - GET: dice si está disponible, para que el chat ofrezca otro camino si no.
// - POST: recibe un mensaje y devuelve la respuesta a medida que se escribe (una línea JSON por
//   evento, ver EventoMei). El historial vive en la base: el navegador solo guarda la clave de su
//   conversación, así que nadie puede inventarle a Mei cosas que no dijo.
// Exige JSON: un formulario de otro sitio no puede mandarlo.
import type { APIRoute } from 'astro';
import { TURNSTILE_SECRET_KEY } from 'astro:env/server';
import { z } from 'astro/zod';
import { IDIOMAS, type ConversacionMei } from '../../../../db/schema';
import { POLITICA_DATOS_VERSION } from '../../../config/legal';
import { MAX_CARACTERES, MAX_MENSAJES, MAX_POR_HORA } from '../../../config/mei';
import { getDb } from '../../../lib/db';
import {
  buscarConversacion,
  contarPreguntasDesde,
  crearConversacion,
  instruccionesVigentes,
} from '../../../lib/db/mei';
import { CAMPO_TURNSTILE, verificarTurnstile } from '../../../lib/formularios/turnstile';
import { fraseDelGlobo, globosDe } from '../../../lib/mei/globos';
import { avisoDelGlobo, contextoDeLaVisita } from '../../../lib/mei/instrucciones';
import { crearFreno } from '../../../lib/mei/limites';
import { nombreDePagina } from '../../../lib/mei/paginas';
import { responder, type EventoMei } from '../../../lib/mei/responder';
import { borrarVencidasUnaVezAlDia } from '../../../lib/mei/retencion';
import {
  clienteDeMei,
  instruccionesActuales,
  limiteDiario,
  modeloDeMei,
  tieneLlave,
} from '../../../lib/mei/servicio';

export const prerender = false;

const TAMANO_MAXIMO = 8 * 1024;
const entrada = z.object({
  mensaje: z.string().trim().min(1).max(MAX_CARACTERES),
  clave: z.string().min(20).max(64).optional(),
  idioma: z.enum(IDIOMAS).default('es'),
  pagina: z
    .string()
    .max(255)
    .regex(/^\/(?![/\\])/)
    .optional()
    .catch(undefined),
  /** Cuál globito tocó la persona (ver globos.ts). */
  globo: z.string().max(40).optional().catch(undefined),
  [CAMPO_TURNSTILE]: z.string().optional(),
});

const mensajesPorVisitante = crearFreno(MAX_POR_HORA.mensajes);
const conversacionesPorVisitante = crearFreno(MAX_POR_HORA.conversaciones);
/** Conversaciones con una respuesta en curso: un mensaje a la vez. */
const ocupadas = new Set<number>();

const falla = (motivo: string, status: number) => Response.json({ ok: false, motivo }, { status });

export const GET: APIRoute = async () => {
  let activa = false;
  try {
    activa = tieneLlave() && (await instruccionesVigentes(getDb())) !== null;
  } catch (error) {
    registrar(error);
  }
  return Response.json({ activa }, { headers: { 'Cache-Control': 'no-store' } });
};

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (!tieneLlave()) return falla('apagada', 503);
  if (!(request.headers.get('content-type') ?? '').includes('application/json')) {
    return falla('formato', 415);
  }
  if (Number(request.headers.get('content-length') ?? 0) > TAMANO_MAXIMO) {
    return falla('muy-grande', 413);
  }
  const datos = entrada.safeParse(await request.json().catch(() => null));
  if (!datos.success) return falla('formato', 400);
  const { mensaje, clave, idioma, pagina, globo } = datos.data;

  if (!mensajesPorVisitante.permitir(clientAddress)) return falla('demasiadas', 429);

  const db = getDb();
  let conversacion: ConversacionMei;
  let claveNueva: string | undefined;
  let instrucciones: string | null;
  try {
    const ayer = new Date(Date.now() - 24 * 60 * 60 * 1000);
    if ((await contarPreguntasDesde(db, ayer)) >= limiteDiario()) return falla('descanso', 503);
    instrucciones = await instruccionesActuales(db);
    if (!instrucciones) return falla('apagada', 503);

    if (clave) {
      const existente = await buscarConversacion(db, clave);
      if (!existente) return falla('conversacion', 404);
      if (existente.mensajes >= MAX_MENSAJES) return falla('tope', 429);
      conversacion = existente;
    } else {
      if (!conversacionesPorVisitante.permitir(clientAddress)) return falla('demasiadas', 429);
      if (TURNSTILE_SECRET_KEY) {
        const v = await verificarTurnstile(datos.data[CAMPO_TURNSTILE], TURNSTILE_SECRET_KEY, {
          ip: clientAddress,
        });
        if (v === 'invalido') return falla('verificacion', 400);
      }
      // El aviso de datos está a la vista junto a la casilla del primer mensaje; escribir y enviar
      // después de leerlo es la autorización (Decreto 1377 de 2013, art. 7).
      const nueva = await crearConversacion(db, {
        idioma,
        pagina: pagina ?? null,
        politicaVersion: POLITICA_DATOS_VERSION,
        ahora: new Date(),
      });
      conversacion = nueva.conversacion;
      claveNueva = nueva.clave;
      // En segundo plano: la respuesta no la espera.
      void borrarVencidasUnaVezAlDia(db).catch(registrar);
    }
  } catch (error) {
    registrar(error);
    return falla('no-disponible', 503);
  }

  // Sin esperas entre la revisión y la marca: dos envíos a la vez no pasan los dos.
  if (ocupadas.has(conversacion.id)) return falla('ocupada', 409);
  ocupadas.add(conversacion.id);
  const frase = globo ? fraseDelGlobo(globosDe(idioma), globo) : null;
  const avisos = [
    ...(claveNueva
      ? [
          contextoDeLaVisita({
            pagina: nombreDePagina(pagina ?? '/'),
            idioma,
            fecha: new Date(),
          }),
        ]
      : []),
    ...(frase ? [avisoDelGlobo(frase)] : []),
  ];
  const codificador = new TextEncoder();
  const cuerpo = new ReadableStream<Uint8Array>({
    async start(control) {
      // Si la persona cierra el chat, la respuesta termina igual y queda guardada.
      let abierto = true;
      const emitir = (evento: EventoMei) => {
        if (!abierto) return;
        try {
          control.enqueue(codificador.encode(`${JSON.stringify(evento)}\n`));
        } catch {
          abierto = false;
        }
      };
      try {
        if (claveNueva) emitir({ t: 'clave', clave: claveNueva });
        const { n } = await responder({
          db,
          cliente: clienteDeMei(),
          modelo: modeloDeMei(),
          instrucciones,
          conversacion,
          texto: mensaje,
          ...(avisos.length > 0 && { contexto: avisos.join('\n') }),
          emitir,
        });
        emitir({
          t: 'fin',
          n,
          quedan: Math.max(0, MAX_MENSAJES - conversacion.mensajes - 1),
        });
      } catch (error) {
        registrar(error);
        emitir({ t: 'error', motivo: 'no-disponible' });
      } finally {
        ocupadas.delete(conversacion.id);
        if (abierto) {
          try {
            control.close();
          } catch {
            // Ya estaba cerrado.
          }
        }
      }
    },
  });
  return new Response(cuerpo, {
    headers: {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Cache-Control': 'no-store, no-transform',
      // Que el proxy no guarde la respuesta para entregarla de una sola vez.
      'X-Accel-Buffering': 'no',
    },
  });
};

/** Al registro del servidor va el tipo de falla, nunca lo que escribió la persona. */
function registrar(error: unknown) {
  const e = error as Error & { status?: number; cause?: { code?: string } };
  console.error('[mei] sin respuesta:', e.name, e.status ?? e.cause?.code ?? 'sin-codigo');
}
