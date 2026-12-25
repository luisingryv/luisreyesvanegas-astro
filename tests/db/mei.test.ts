import { fileURLToPath } from 'node:url';
import Anthropic from '@anthropic-ai/sdk';
import { eq, sql } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/mysql2/migrator';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { meiConversaciones, meiMensajes } from '../../db/schema';
import { crearDb } from '../../src/lib/db/cliente';
import {
  activarCorreccion,
  borrarConversacion,
  buscarConversacion,
  contarPreguntasDesde,
  correccionesActivas,
  crearConversacion,
  enlazarSolicitud,
  guardarCorreccion,
  guardarInstrucciones,
  guardarMensaje,
  instruccionesVigentes,
  listarConversaciones,
  mensajesDe,
  opinar,
  revisarConversacion,
} from '../../src/lib/db/mei';
import { obtenerSolicitud } from '../../src/lib/db/solicitudes';
import { procesarSolicitud } from '../../src/lib/formularios/procesar';
import { AVISO_CONTACTO_ENVIADO } from '../../src/lib/mei/instrucciones';
import { responder, type EventoMei } from '../../src/lib/mei/responder';
import { borrarVencidas, borrarVencidasUnaVezAlDia } from '../../src/lib/mei/retencion';
import { avisoDesactivado, crmDesactivado } from '../../src/lib/servicios/integraciones';
import { crearAnthropicFalso } from '../apoyo/anthropic-falso';

const url = process.env.DATABASE_URL_TEST;
if (!url || !/_test(\?|$)/.test(url)) throw new Error('DATABASE_URL_TEST debe apuntar a *_test.');
const { db, cerrar } = crearDb(url);
let falso: Awaited<ReturnType<typeof crearAnthropicFalso>>;
let cliente: Anthropic;

const nuevaConversacion = (ahora = new Date()) =>
  crearConversacion(db, { idioma: 'es', pagina: '/es/consultoria', politicaVersion: 'x', ahora });

/** Un turno completo contra la API falsa; devuelve los eventos que vería el chat. */
async function turno(clave: string, texto: string, contexto?: string) {
  const eventos: EventoMei[] = [];
  const conversacion = (await buscarConversacion(db, clave))!;
  const resultado = await responder({
    db,
    cliente,
    modelo: 'claude-opus-5-6',
    instrucciones: 'Eres Mei.',
    conversacion,
    texto,
    contexto,
    emitir: (e) => eventos.push(e),
  });
  const escrito = eventos.reduce(
    (t, e) => (e.t === 'texto' ? t + e.v : e.t === 'limpiar' ? '' : t),
    '',
  );
  return { eventos, escrito, ...resultado };
}

beforeAll(async () => {
  await migrate(db, {
    migrationsFolder: fileURLToPath(new URL('../../db/migraciones', import.meta.url)),
  });
  falso = await crearAnthropicFalso();
  cliente = new Anthropic({ apiKey: 'prueba', baseURL: falso.url, maxRetries: 0 });
});
beforeEach(async () => {
  falso.limpiar();
  await db.delete(meiConversaciones);
  await db.execute(sql`TRUNCATE TABLE mei_correcciones`);
  await db.execute(sql`TRUNCATE TABLE mei_instrucciones`);
  await db.execute(sql`TRUNCATE TABLE solicitudes`);
});
afterAll(async () => {
  await falso.cerrar();
  await cerrar();
});

describe('una conversación', () => {
  it('guarda la clave como hash y encuentra la conversación solo con la clave en claro', async () => {
    const { clave, conversacion } = await nuevaConversacion();
    expect(conversacion.claveHash).not.toContain(clave);
    expect((await buscarConversacion(db, clave))?.id).toBe(conversacion.id);
    expect(await buscarConversacion(db, conversacion.claveHash)).toBeUndefined();
  });

  it('responde, guarda las dos partes y suma el consumo', async () => {
    const { clave, conversacion } = await nuevaConversacion();
    falso.responder({ contenido: [{ type: 'text', text: 'Luis es arquitecto cloud e IA.' }] });
    const r = await turno(clave, '¿Qué hace Luis?', 'Aviso del sitio: página Consultoría.');
    expect(r).toMatchObject({ escrito: 'Luis es arquitecto cloud e IA.', fin: 'end_turn', n: 1 });
    const filas = await mensajesDe(db, conversacion.id);
    expect(filas.map((f) => f.rol)).toEqual(['sistema', 'visitante', 'mei']);
    expect(await buscarConversacion(db, clave)).toMatchObject({
      mensajes: 1,
      modelo: 'claude-opus-5-6',
      tokensEntrada: 100,
      tokensSalida: 40,
      tokensCacheLeidos: 5000,
      tokensCacheEscritos: 200,
    });
    const { cuerpo, betas } = falso.peticiones[0]!;
    // El aviso del sitio va después del mensaje, como instrucción del sistema.
    expect(cuerpo.messages).toEqual([
      { role: 'user', content: '¿Qué hace Luis?' },
      { role: 'system', content: 'Aviso del sitio: página Consultoría.' },
    ]);
    expect(cuerpo).toMatchObject({ output_config: { effort: 'low' }, fallbacks: 'default' });
    expect(betas).toContain('server-side-fallback-2026-07-01');
  });

  it('reenvía el historial sin cambiarlo: cada petición empieza igual que la anterior', async () => {
    const { clave } = await nuevaConversacion();
    const pensar = { type: 'thinking' as const, thinking: '', signature: 'firma-1' };
    falso.responder(
      { contenido: [pensar, { type: 'text', text: 'Uno.' }] },
      {
        contenido: [
          {
            type: 'tool_use',
            id: 't1',
            name: 'anotar_duda',
            input: { pregunta: '¿Tiene oficina?' },
          },
        ],
        fin: 'tool_use',
      },
      { contenido: [{ type: 'text', text: 'Dos.' }] },
      { contenido: [{ type: 'text', text: 'Tres.' }] },
    );
    await turno(clave, 'Hola', 'Aviso.');
    await turno(clave, '¿Tiene oficina?');
    await turno(clave, 'Gracias');
    const mensajes = falso.peticiones.map((p) => p.cuerpo.messages);
    expect(mensajes).toHaveLength(4);
    for (let i = 1; i < mensajes.length; i++) {
      expect(mensajes[i]!.slice(0, mensajes[i - 1]!.length)).toEqual(mensajes[i - 1]);
    }
    expect(mensajes[1]![2]!.content).toEqual([pensar, { type: 'text', text: 'Uno.' }]);
  });

  it('anota lo que no supo responder y sale en las alertas', async () => {
    const { clave, conversacion } = await nuevaConversacion();
    await nuevaConversacion();
    falso.responder(
      {
        contenido: [
          { type: 'tool_use', id: 't1', name: 'anotar_duda', input: { pregunta: '¿Da clases?' } },
        ],
        fin: 'tool_use',
      },
      { contenido: [{ type: 'text', text: 'No tengo ese dato.' }] },
    );
    await turno(clave, '¿Da clases?');
    const alertas = await listarConversaciones(db, { filtro: 'alertas', limite: 10 });
    expect(alertas.map((c) => c.id)).toEqual([conversacion.id]);
    expect(alertas[0]!.lista.at(-1)).toMatchObject({ duda: '¿Da clases?', rol: 'mei' });
  });

  it('abre el formulario con lo que la persona ya contó, sin inventar que se envió', async () => {
    const { clave } = await nuevaConversacion();
    const input = { resumen: 'Quiero migrar a AWS.', nombre: 'Ana', pais: 'ZZ' };
    falso.responder(
      {
        contenido: [{ type: 'tool_use', id: 't1', name: 'mostrar_contacto', input }],
        fin: 'tool_use',
      },
      { contenido: [{ type: 'text', text: 'Revisa el formulario.' }] },
    );
    const r = await turno(clave, 'Quiero hablar con Luis');
    expect(r.eventos.find((e) => e.t === 'contacto')).toEqual({
      t: 'contacto',
      // El país que no existe se descarta.
      datos: { resumen: 'Quiero migrar a AWS.', nombre: 'Ana', pais: undefined },
    });
    const resultado = JSON.stringify(falso.peticiones[1]!.cuerpo.messages.at(-1));
    expect(resultado).toContain('todavía no lo ha enviado');
  });

  it('no usa una herramienta cortada a la mitad', async () => {
    const { clave } = await nuevaConversacion();
    falso.responder({
      contenido: [
        { type: 'tool_use', id: 't1', name: 'mostrar_contacto', input: { resumen: 'Quiero' } },
      ],
      fin: 'max_tokens',
    });
    const r = await turno(clave, 'Quiero hablar con Luis');
    expect(r.eventos.some((e) => e.t === 'contacto')).toBe(false);
    expect(r.escrito).toContain('otra forma');
  });

  it('si los filtros rechazan un mensaje, responde con amabilidad y no lo vuelve a enviar', async () => {
    const { clave } = await nuevaConversacion();
    falso.responder(
      { contenido: [{ type: 'text', text: 'A medias' }], fin: 'refusal' },
      { contenido: [{ type: 'text', text: 'Hola.' }] },
    );
    const r = await turno(clave, 'mensaje rechazado', 'Aviso.');
    expect(r.escrito).toContain('no te puedo ayudar');
    expect(r.escrito).not.toContain('A medias');
    const siguiente = await turno(clave, 'Hola');
    expect(siguiente.n).toBe(2);
    expect(falso.peticiones[1]!.cuerpo.messages).toEqual([
      { role: 'user', content: 'Hola' },
      { role: 'system', content: 'Aviso.' },
    ]);
  });

  it('si la API falla, el mensaje queda guardado y va junto con el siguiente', async () => {
    const { clave } = await nuevaConversacion();
    falso.responder({ contenido: [], estado: 500 });
    await expect(turno(clave, 'Primero')).rejects.toThrow();
    await turno(clave, 'Segundo');
    expect(falso.peticiones[1]!.cuerpo.messages).toEqual([
      { role: 'user', content: 'Primero\n\nSegundo' },
    ]);
  });
});

describe('contacto', () => {
  it('guarda la solicitud y Mei se entera en el siguiente mensaje', async () => {
    const { clave, conversacion } = await nuevaConversacion();
    await turno(clave, 'Quiero hablar con Luis');
    const r = await procesarSolicitud(
      {
        formulario: 'mei',
        nombre: 'Ana Pérez',
        pais: 'CO',
        telefono: '300 123 4567',
        email: 'ana@ejemplo.com',
        mensaje: 'Quiero migrar.',
        acepta: true,
      },
      { db, crm: crmDesactivado, aviso: avisoDesactivado },
    );
    const id = r.ok ? r.id! : 0;
    expect(await obtenerSolicitud(db, id)).toMatchObject({
      formulario: 'mei',
      mensaje: 'Quiero migrar.',
    });
    await enlazarSolicitud(db, conversacion.id, id);
    await guardarMensaje(
      db,
      conversacion.id,
      { rol: 'sistema', texto: AVISO_CONTACTO_ENVIADO },
      new Date(),
    );
    await turno(clave, 'Listo');
    expect(falso.peticiones.at(-1)!.cuerpo.messages.slice(-2)).toEqual([
      { role: 'user', content: 'Listo' },
      { role: 'system', content: AVISO_CONTACTO_ENVIADO },
    ]);
  });
});

describe('revisión', () => {
  it('la opinión cae en la respuesta indicada y una mala aparece en las alertas', async () => {
    const { clave, conversacion } = await nuevaConversacion();
    await turno(clave, 'Uno');
    await turno(clave, 'Dos');
    expect(await opinar(db, conversacion.id, 2, 'mal')).toBe(true);
    expect(await opinar(db, conversacion.id, 3, 'mal')).toBe(false);
    const filas = await mensajesDe(db, conversacion.id);
    expect(filas.filter((f) => f.rol === 'mei').map((f) => f.opinion)).toEqual([null, 'mal']);
    expect(await listarConversaciones(db, { filtro: 'alertas', limite: 10 })).toHaveLength(1);

    await revisarConversacion(db, conversacion.id, 'mal', 'Inventó un plazo', new Date());
    expect(await listarConversaciones(db, { filtro: 'alertas', limite: 10 })).toHaveLength(0);
    expect((await listarConversaciones(db, { filtro: 'mal', limite: 10 }))[0]!.nota).toBe(
      'Inventó un plazo',
    );
    // Si la persona sigue conversando, vuelve a quedar pendiente.
    await turno(clave, 'Tres');
    expect((await buscarConversacion(db, clave))!.revision).toBe('pendiente');
  });

  it('las correcciones entran en orden y se pueden apagar', async () => {
    const uno = await guardarCorreccion(db, {
      pregunta: '¿A?',
      respuesta: 'a',
      conversacionId: null,
    });
    await guardarCorreccion(db, { pregunta: '¿B?', respuesta: 'b', conversacionId: null });
    expect((await correccionesActivas(db, 10)).map((c) => c.respuesta)).toEqual(['a', 'b']);
    expect((await correccionesActivas(db, 1)).map((c) => c.respuesta)).toEqual(['b']);
    expect(await activarCorreccion(db, uno, false)).toBe(true);
    // Repetirlo no es un error, aunque no cambie nada.
    expect(await activarCorreccion(db, uno, false)).toBe(true);
    expect((await correccionesActivas(db, 10)).map((c) => c.respuesta)).toEqual(['b']);
  });

  it('valen las últimas instrucciones guardadas', async () => {
    expect(await instruccionesVigentes(db)).toBeNull();
    await guardarInstrucciones(db, 'primeras');
    await guardarInstrucciones(db, 'segundas');
    expect(await instruccionesVigentes(db)).toBe('segundas');
  });

  it('cuenta las preguntas del día y borra lo vencido con sus mensajes', async () => {
    const vieja = await nuevaConversacion(new Date('2024-01-01T00:00:00Z'));
    await guardarMensaje(
      db,
      vieja.conversacion.id,
      { rol: 'visitante', texto: 'hola' },
      new Date('2024-01-01T00:00:00Z'),
    );
    const nueva = await nuevaConversacion();
    await turno(nueva.clave, 'Hola');
    expect(await contarPreguntasDesde(db, new Date(Date.now() - 86_400_000))).toBe(1);
    expect(await borrarVencidas(db)).toBe(1);
    expect(
      await db
        .select()
        .from(meiMensajes)
        .where(eq(meiMensajes.conversacionId, vieja.conversacion.id)),
    ).toHaveLength(0);
    expect(await borrarConversacion(db, nueva.conversacion.id)).toBe(true);
    expect(await buscarConversacion(db, nueva.clave)).toBeUndefined();
  });

  it('la limpieza al conversar corre una vez al día', async () => {
    const antigua = () => nuevaConversacion(new Date('2024-01-01T12:00:00Z'));
    const hoy = new Date();
    const primera = await antigua();
    await borrarVencidasUnaVezAlDia(db, hoy);
    expect(await buscarConversacion(db, primera.clave)).toBeUndefined();
    const segunda = await antigua();
    await borrarVencidasUnaVezAlDia(db, hoy);
    expect(await buscarConversacion(db, segunda.clave)).toBeDefined();
    await borrarVencidasUnaVezAlDia(db, new Date(hoy.getTime() + 86_400_000));
    expect(await buscarConversacion(db, segunda.clave)).toBeUndefined();
  });
});
