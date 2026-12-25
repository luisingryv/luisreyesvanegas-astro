// POST /api/solicitudes: recibe los formularios del sitio.
// - Con JavaScript (fetch y JSON): responde JSON con el resultado y los errores por campo.
// - Sin JavaScript (formulario HTML): guarda y vuelve a la página con ?formulario=enviado|error.
// - Agenda de Consultoría: después de guardar abre la página de reservas, si está configurada.
// Astro rechaza los formularios enviados desde otros dominios (security.checkOrigin).
// - Con las llaves de Cloudflare Turnstile configuradas, cada envío trae su token y se verifica
//   antes de guardar (21 nov 2026).
import type { APIRoute } from 'astro';
import { CALENDAR_BOOKING_URL, TURNSTILE_SECRET_KEY } from 'astro:env/server';
import { getDictionary } from '../../i18n';
import { localizedPath } from '../../i18n/routes';
import { getAgenda, type Agenda } from '../../lib/agenda';
import { correoDeConfirmacion, enviarCorreo } from '../../lib/agenda/correo';
import { cuposLibres, pedirReserva } from '../../lib/agenda/reservas';
import { getDb, obtenerSolicitud } from '../../lib/db';
import { procesarSolicitud, type ResultadoSolicitud } from '../../lib/formularios/procesar';
import { CAMPO_TURNSTILE, verificarTurnstile } from '../../lib/formularios/turnstile';
import { getIntegraciones } from '../../lib/servicios';

export const prerender = false;

const TAMANO_MAXIMO = 32 * 1024;

const estadoHttp = (r: ResultadoSolicitud) => (r.ok ? 201 : r.motivo === 'demasiadas' ? 429 : 400);

function volverALaPagina(
  entrada: Record<string, unknown>,
  resultado: 'enviado' | 'error',
  base: string,
) {
  const { pagina, avisos } = entrada;
  const ruta = typeof pagina === 'string' && /^\/(?![/\\])/.test(pagina) ? pagina : '/';
  const destino = new URL(ruta, base);
  destino.searchParams.set('formulario', resultado);
  // El formulario muestra el mensaje con :target, sin JavaScript. Con dos formularios en la
  // página, el segundo manda su prefijo (`avisos`) para que se vea su propio aviso.
  const prefijo =
    typeof avisos === 'string' && /^formulario-[a-z]{2,20}$/.test(avisos) ? avisos : 'formulario';
  destino.hash = `${prefijo}-${resultado}`;
  return new Response(null, {
    status: 303,
    headers: { Location: destino.pathname + destino.search + destino.hash },
  });
}

/** Hora pedida para la llamada gratis, si el formulario trae una. */
function horaPedida({ formulario, interes, inicio }: Record<string, unknown>): Date | null {
  if (formulario !== 'rapido' || interes !== 'llamada' || typeof inicio !== 'string') return null;
  const fecha = new Date(inicio);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

/** Manda el correo para confirmar la hora. false si no se pudo: Luis escribe para agendar. */
async function reservar(agenda: Agenda, solicitudId: number, inicio: Date, base: string) {
  const db = getDb();
  const solicitud = await obtenerSolicitud(db, solicitudId);
  if (!solicitud) return false;
  const { email, idioma, nombre } = solicitud;
  const resultado = await pedirReserva(
    { solicitudId, email, idioma, nombre: nombre ?? email },
    inicio,
    {
      db,
      enviar: ({ token, vence }) => {
        const enlace = new URL(localizedPath(idioma, 'confirmarLlamada'), base);
        enlace.searchParams.set('t', token);
        return enviarCorreo(
          { ...agenda.resend, para: email },
          correoDeConfirmacion(getDictionary(idioma).agenda, {
            enlace: enlace.href,
            inicio,
            vence,
            idioma,
          }),
        );
      },
    },
  );
  if (resultado !== 'correo') console.warn('[agenda] reserva sin correo:', resultado);
  return resultado === 'correo';
}

export const POST: APIRoute = async ({ request, clientAddress, site }) => {
  if (Number(request.headers.get('content-length') ?? 0) > TAMANO_MAXIMO) {
    return Response.json({ ok: false, motivo: 'muy-grande' }, { status: 413 });
  }

  const esJson = (request.headers.get('content-type') ?? '').includes('application/json');
  let entrada: Record<string, unknown>;
  try {
    entrada = esJson
      ? ((await request.json()) as Record<string, unknown>)
      : Object.fromEntries(await request.formData());
  } catch {
    return Response.json({ ok: false, motivo: 'formato' }, { status: 400 });
  }

  // La agenda exige que Cloudflare haya dicho que sí; los demás formularios toleran su caída.
  let verificado = false;
  if (TURNSTILE_SECRET_KEY) {
    const verificacion = await verificarTurnstile(entrada[CAMPO_TURNSTILE], TURNSTILE_SECRET_KEY, {
      ip: clientAddress,
    });
    if (verificacion === 'sin-respuesta') {
      console.warn('[solicitudes] Turnstile no respondió; se deja pasar la solicitud.');
    } else if (verificacion === 'invalido') {
      return esJson
        ? Response.json({ ok: false, motivo: 'verificacion' }, { status: 400 })
        : volverALaPagina(entrada, 'error', request.url);
    }
    verificado = verificacion === 'valido';
  }
  delete entrada[CAMPO_TURNSTILE];

  // Llamada gratis: la hora se revisa antes de guardar, para que la persona elija otra si ya se fue.
  let hora = horaPedida(entrada);
  const agendaLlamada = hora && verificado ? getAgenda() : null;
  if (hora && agendaLlamada) {
    try {
      const pedida = hora.getTime();
      const libres = await cuposLibres({ db: getDb(), calendario: agendaLlamada.calendario });
      if (!libres.some((libre) => libre.getTime() === pedida)) {
        return Response.json({ ok: false, motivo: 'cupo' }, { status: 409 });
      }
    } catch (error) {
      console.error('[agenda] no se pudo revisar la hora:', (error as Error).message);
      hora = null;
    }
  }

  let resultado: ResultadoSolicitud;
  try {
    resultado = await procesarSolicitud(entrada, { db: getDb(), ...getIntegraciones() });
  } catch (error) {
    // El detalle va solo al registro del servidor, nunca al visitante: puede revelar el usuario,
    // el host o las tablas de la base (25 nov 2026).
    const err = error as Error & { cause?: { message?: string; code?: string } };
    console.error(
      '[solicitudes] no se pudo guardar:',
      err.cause?.code ?? 'sin-codigo',
      err.cause?.message ?? err.message,
    );
    return esJson
      ? Response.json({ ok: false, motivo: 'no-disponible' }, { status: 503 })
      : volverALaPagina(entrada, 'error', request.url);
  }

  // Llamada gratis: falta que la persona confirme desde su correo.
  let reserva = false;
  if (resultado.ok && resultado.id !== null && hora && agendaLlamada) {
    try {
      // El enlace usa el dominio del sitio, nunca el que diga la petición.
      reserva = await reservar(
        agendaLlamada,
        resultado.id,
        hora,
        import.meta.env.DEV ? request.url : site!.href,
      );
    } catch (error) {
      console.error('[agenda] no se pudo pedir la reserva:', (error as Error).message);
    }
  }

  // Agenda de Consultoría: después de guardar los datos se abre la página de reservas de Google
  // Calendar (si Luis ya configuró su URL). Con el formulario corto, solo si la persona pidió la
  // sesión: la llamada gratis de 20 minutos tiene su propia agenda.
  const quiereAgendar =
    entrada.formulario === 'consultoria' ||
    (entrada.formulario === 'rapido' && entrada.interes === 'sesion');
  const agenda = resultado.ok && quiereAgendar ? CALENDAR_BOOKING_URL : undefined;

  if (!esJson) {
    if (agenda) return new Response(null, { status: 303, headers: { Location: agenda } });
    return volverALaPagina(entrada, resultado.ok ? 'enviado' : 'error', request.url);
  }
  // El id interno no sale del servidor.
  const cuerpo = resultado.ok
    ? { ok: true, ...(agenda && { agenda }), ...(reserva && { reserva }) }
    : resultado;
  return Response.json(cuerpo, { status: estadoHttp(resultado) });
};
