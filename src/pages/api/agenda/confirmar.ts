// POST /api/agenda/confirmar: confirma la llamada con el enlace que llegó al correo. Es POST, con
// un botón en la página, porque algunos correos abren solos los enlaces para revisarlos.
// Astro rechaza los envíos desde otros dominios (security.checkOrigin).
import type { APIRoute } from 'astro';
import { getDictionary } from '../../../i18n';
import { defaultLocale, publishedLocales, type PublishedLocale } from '../../../i18n/config';
import { localizedPath } from '../../../i18n/routes';
import { getAgenda } from '../../../lib/agenda';
import { confirmarReserva, type ResultadoConfirmacion } from '../../../lib/agenda/reservas';
import { getDb } from '../../../lib/db';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const datos = await request.formData().catch(() => new FormData());
  const token = datos.get('t');
  const pedido = datos.get('idioma');
  const idioma = publishedLocales.find((l) => l === pedido) ?? defaultLocale;

  const agenda = getAgenda();
  let resultado: ResultadoConfirmacion = 'vencido';
  if (!agenda) resultado = 'no-disponible';
  else if (typeof token === 'string' && /^[\w-]{43}$/.test(token)) {
    try {
      resultado = await confirmarReserva(
        token,
        { db: getDb(), calendario: agenda.calendario },
        (suyo, nombre) => {
          const t = getDictionary(suyo as PublishedLocale).agenda;
          return { titulo: t.citaTitulo.replace('{nombre}', () => nombre), detalle: t.citaDetalle };
        },
      );
    } catch (error) {
      console.error('[agenda] confirmar:', (error as Error).message);
      resultado = 'no-disponible';
    }
  }
  return new Response(null, {
    status: 303,
    headers: {
      Location: `${localizedPath(idioma, 'confirmarLlamada')}?estado=${resultado}`,
      'Cache-Control': 'no-store',
    },
  });
};
