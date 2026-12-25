// /api/mei/revision: lo que Luis usa (desde el portal) para seguir lo que la gente conversa con
// Mei y corregirla. Pide "Authorization: Bearer <MEI_TOKEN_REVISION>".
// GET  ?ver=alertas|pendiente|mal|bien|todas  → conversaciones, de la más reciente a la más antigua
//      ?ver=correcciones | instrucciones      → lo que Mei tiene en sus instrucciones
// POST { accion: … }                          → revisar, corregir, activar, borrar, instrucciones
import type { APIRoute } from 'astro';
import { MEI_TOKEN_REVISION } from 'astro:env/server';
import { z } from 'astro/zod';
import { getDb } from '../../../lib/db';
import {
  activarCorreccion,
  borrarConversacion,
  guardarCorreccion,
  guardarInstrucciones,
  instruccionesVigentes,
  listarConversaciones,
  listarCorrecciones,
  revisarConversacion,
} from '../../../lib/db/mei';
import { costoEstimado } from '../../../lib/mei/costo';
import { tokenValido } from '../../../lib/mei/token';

export const prerender = false;

const id = z.int().positive();
const consulta = z.object({
  ver: z
    .enum(['alertas', 'pendiente', 'mal', 'bien', 'todas', 'correcciones', 'instrucciones'])
    .default('alertas'),
  limite: z.coerce.number().int().min(1).max(50).default(20),
  antesDe: z.coerce.number().int().positive().optional(),
});
const accion = z.discriminatedUnion('accion', [
  z.object({
    accion: z.literal('revisar'),
    id,
    revision: z.enum(['pendiente', 'bien', 'mal']),
    nota: z.string().trim().max(2000).nullish(),
  }),
  /** Entra en las instrucciones de Mei desde el siguiente mensaje. */
  z.object({
    accion: z.literal('corregir'),
    pregunta: z.string().trim().min(3).max(500),
    respuesta: z.string().trim().min(3).max(2000),
    conversacion: id.nullish(),
  }),
  z.object({ accion: z.literal('activar'), id, activa: z.boolean() }),
  /** Borra la conversación y sus mensajes: derecho de supresión (Ley 1581). */
  z.object({ accion: z.literal('borrar'), id }),
  /** Reemplaza las reglas de Mei; las anteriores quedan en el historial de la base. */
  z.object({
    accion: z.literal('instrucciones'),
    texto: z.string().trim().min(200).max(20_000),
  }),
]);

const responderJson = (cuerpo: unknown, status = 200) =>
  Response.json(cuerpo, { status, headers: { 'Cache-Control': 'no-store' } });
const sinPermiso = () => responderJson({ ok: false }, 401);
const sinBase = (error: unknown) => {
  console.error('[mei] revisión no disponible:', (error as Error).name);
  return responderJson({ ok: false }, 503);
};

export const GET: APIRoute = async ({ request, url }) => {
  if (!tokenValido(request.headers.get('authorization'), MEI_TOKEN_REVISION)) return sinPermiso();
  const q = consulta.safeParse(Object.fromEntries(url.searchParams));
  if (!q.success) return responderJson({ ok: false }, 400);
  const { ver, limite, antesDe } = q.data;
  try {
    const db = getDb();
    if (ver === 'instrucciones') {
      return responderJson({ ok: true, texto: await instruccionesVigentes(db) });
    }
    if (ver === 'correcciones') {
      return responderJson({ ok: true, correcciones: await listarCorrecciones(db) });
    }
    const conversaciones = await listarConversaciones(db, { filtro: ver, limite, antesDe });
    return responderJson({
      ok: true,
      conversaciones: conversaciones.map((c) => ({
        id: c.id,
        creadoEn: c.creadoEn,
        ultimoMensajeEn: c.ultimoMensajeEn,
        idioma: c.idioma,
        pagina: c.pagina,
        dejoSusDatos: c.solicitudId !== null,
        revision: c.revision,
        nota: c.nota,
        revisadaEn: c.revisadaEn,
        modelo: c.modelo,
        costoUsd: costoEstimado(c),
        mensajes: c.lista.map(({ id: idMensaje, creadoEn, rol, texto, fin, duda, opinion }) => ({
          id: idMensaje,
          creadoEn,
          rol,
          texto,
          duda,
          opinion,
          rechazado: fin === 'refusal',
        })),
      })),
      /** Para pedir la página siguiente con ?antesDe=. */
      siguiente: conversaciones.length === limite ? conversaciones.at(-1)!.id : null,
    });
  } catch (error) {
    return sinBase(error);
  }
};

export const POST: APIRoute = async ({ request }) => {
  if (!tokenValido(request.headers.get('authorization'), MEI_TOKEN_REVISION)) return sinPermiso();
  const datos = accion.safeParse(await request.json().catch(() => null));
  if (!datos.success) return responderJson({ ok: false }, 400);
  const d = datos.data;
  const hecho = (ok: boolean) => responderJson({ ok }, ok ? 200 : 404);
  try {
    const db = getDb();
    switch (d.accion) {
      case 'revisar':
        return hecho(await revisarConversacion(db, d.id, d.revision, d.nota ?? null, new Date()));
      case 'corregir': {
        const idCorreccion = await guardarCorreccion(db, {
          pregunta: d.pregunta,
          respuesta: d.respuesta,
          conversacionId: d.conversacion ?? null,
        });
        return responderJson({ ok: true, id: idCorreccion }, 201);
      }
      case 'activar':
        return hecho(await activarCorreccion(db, d.id, d.activa));
      case 'borrar':
        return hecho(await borrarConversacion(db, d.id));
      case 'instrucciones':
        await guardarInstrucciones(db, d.texto);
        return responderJson({ ok: true }, 201);
    }
  } catch (error) {
    return sinBase(error);
  }
};
