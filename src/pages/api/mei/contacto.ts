// POST /api/mei/contacto: el formulario que Mei abre en el chat. Pasa por el mismo camino que los
// demás formularios (base, CRM y aviso a Luis) y queda enlazado con la conversación.
import type { APIRoute } from 'astro';
import { z } from 'astro/zod';
import { MAX_POR_HORA } from '../../../config/mei';
import { getDb } from '../../../lib/db';
import { buscarConversacion, enlazarSolicitud, guardarMensaje } from '../../../lib/db/mei';
import { procesarSolicitud } from '../../../lib/formularios/procesar';
import { AVISO_CONTACTO_ENVIADO } from '../../../lib/mei/instrucciones';
import { crearFreno } from '../../../lib/mei/limites';
import { getIntegraciones } from '../../../lib/servicios';

export const prerender = false;

const TAMANO_MAXIMO = 16 * 1024;
const contactosPorVisitante = crearFreno(MAX_POR_HORA.contactos);
const entrada = z.looseObject({ clave: z.string().min(20).max(64), mensaje: z.string().max(3000) });

const falla = (motivo: string, status: number) => Response.json({ ok: false, motivo }, { status });

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (!(request.headers.get('content-type') ?? '').includes('application/json')) {
    return falla('formato', 415);
  }
  if (Number(request.headers.get('content-length') ?? 0) > TAMANO_MAXIMO) {
    return falla('muy-grande', 413);
  }
  const recibido = entrada.safeParse(await request.json().catch(() => null));
  if (!recibido.success) return falla('formato', 400);
  const { clave, mensaje, ...campos } = recibido.data;

  try {
    const db = getDb();
    const conversacion = await buscarConversacion(db, clave);
    if (!conversacion) return falla('conversacion', 404);
    if (!contactosPorVisitante.permitir(clientAddress)) return falla('demasiadas', 429);

    const texto = mensaje.trim();
    const resultado = await procesarSolicitud(
      {
        ...campos,
        formulario: 'mei',
        idioma: conversacion.idioma,
        pagina: conversacion.pagina ?? undefined,
        // Vacío se deja vacío, para que la validación lo pida.
        mensaje: texto && `${texto}\n\nConversación con Mei n.º ${conversacion.id}`,
      },
      { db, ...getIntegraciones() },
    );
    if (!resultado.ok) {
      return Response.json(resultado, { status: resultado.motivo === 'demasiadas' ? 429 : 400 });
    }
    if (resultado.id !== null) {
      await enlazarSolicitud(db, conversacion.id, resultado.id);
      await guardarMensaje(
        db,
        conversacion.id,
        { rol: 'sistema', texto: AVISO_CONTACTO_ENVIADO },
        new Date(),
      );
    }
    return Response.json({ ok: true }, { status: 201 });
  } catch (error) {
    const e = error as Error & { cause?: { code?: string } };
    console.error('[mei] no se pudo guardar el contacto:', e.name, e.cause?.code ?? 'sin-codigo');
    return falla('no-disponible', 503);
  }
};
