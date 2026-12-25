// POST /api/mei/opinion: el visitante dice si una respuesta le sirvió. Lo malo le aparece a Luis
// en las alertas de la revisión.
import type { APIRoute } from 'astro';
import { z } from 'astro/zod';
import { MAX_MENSAJES } from '../../../config/mei';
import { getDb } from '../../../lib/db';
import { buscarConversacion, opinar } from '../../../lib/db/mei';

export const prerender = false;

const entrada = z.object({
  clave: z.string().min(20).max(64),
  n: z.int().min(1).max(MAX_MENSAJES),
  opinion: z.enum(['bien', 'mal']),
});

export const POST: APIRoute = async ({ request }) => {
  if (!(request.headers.get('content-type') ?? '').includes('application/json')) {
    return Response.json({ ok: false }, { status: 415 });
  }
  const datos = entrada.safeParse(await request.json().catch(() => null));
  if (!datos.success) return Response.json({ ok: false }, { status: 400 });
  try {
    const db = getDb();
    const conversacion = await buscarConversacion(db, datos.data.clave);
    const ok =
      conversacion !== undefined &&
      (await opinar(db, conversacion.id, datos.data.n, datos.data.opinion));
    return Response.json({ ok }, { status: ok ? 200 : 404 });
  } catch (error) {
    console.error('[mei] no se pudo guardar la opinión:', (error as Error).name);
    return Response.json({ ok: false }, { status: 503 });
  }
};
