// Google Calendar por su API REST, sin librerías. Usa dos permisos y nada más:
// - calendar.events.freebusy: saber a qué horas está ocupado Luis, sin ver qué tiene.
// - calendar.app.created: crear y manejar solo el calendario "Llamadas" que creó esta app.
// Con esos permisos el sitio no puede leer ni cambiar los eventos personales de Luis.
import type { Intervalo } from './horario';

export interface CredencialesGoogle {
  clienteId: string;
  clienteSecreto: string;
  tokenDeRenovacion: string;
  /** Calendario de las llamadas, creado por scripts/agenda/conectar-google.mjs. */
  calendarioId: string;
}

export interface Cita {
  /** Id propio del evento: repetir la petición no crea dos citas. */
  id: string;
  inicio: Date;
  fin: Date;
  titulo: string;
  descripcion: string;
  invitado: { email: string; nombre: string };
}

export interface Calendario {
  ocupados(desde: Date, hasta: Date): Promise<Intervalo[]>;
  /** Crea la cita con Google Meet e invita a la persona por correo. */
  crearCita(cita: Cita): Promise<{ meet: string | null }>;
}

const API = 'https://www.googleapis.com/calendar/v3';
const ESPERA = 8_000;

export function crearCalendarioGoogle(
  credenciales: CredencialesGoogle,
  { fetcher = fetch }: { fetcher?: typeof fetch } = {},
): Calendario {
  let acceso: { token: string; vence: number } | undefined;

  async function obtenerToken(): Promise<string> {
    if (acceso && acceso.vence > Date.now() + 60_000) return acceso.token;
    const respuesta = await fetcher('https://oauth2.googleapis.com/token', {
      method: 'POST',
      body: new URLSearchParams({
        client_id: credenciales.clienteId,
        client_secret: credenciales.clienteSecreto,
        refresh_token: credenciales.tokenDeRenovacion,
        grant_type: 'refresh_token',
      }),
      signal: AbortSignal.timeout(ESPERA),
    });
    // Solo el código: el cuerpo del error puede repetir datos de la credencial.
    if (!respuesta.ok) throw new Error(`Google no renovó el permiso (${respuesta.status})`);
    const cuerpo = (await respuesta.json()) as { access_token: string; expires_in: number };
    acceso = { token: cuerpo.access_token, vence: Date.now() + cuerpo.expires_in * 1000 };
    return acceso.token;
  }

  async function pedir(ruta: string, cuerpo: unknown): Promise<Response> {
    return fetcher(`${API}${ruta}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${await obtenerToken()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cuerpo),
      signal: AbortSignal.timeout(ESPERA),
    });
  }

  return {
    async ocupados(desde, hasta) {
      const calendarios = ['primary', credenciales.calendarioId];
      const respuesta = await pedir('/freeBusy', {
        timeMin: desde.toISOString(),
        timeMax: hasta.toISOString(),
        items: calendarios.map((id) => ({ id })),
      });
      if (!respuesta.ok) throw new Error(`Google no dio la disponibilidad (${respuesta.status})`);
      const cuerpo = (await respuesta.json()) as {
        calendars?: Record<
          string,
          { errors?: unknown[]; busy?: { start: string; end: string }[] } | undefined
        >;
      };
      const leidos = Object.values(cuerpo.calendars ?? {});
      // Si falta un calendario no se sabe si Luis está libre: mejor no ofrecer horas.
      if (leidos.length < calendarios.length || leidos.some((c) => !c || c.errors?.length)) {
        throw new Error('Google no pudo leer uno de los calendarios');
      }
      return leidos.flatMap((c) =>
        (c!.busy ?? []).map((b) => ({ inicio: new Date(b.start), fin: new Date(b.end) })),
      );
    },

    async crearCita(cita) {
      const ruta = `/calendars/${encodeURIComponent(credenciales.calendarioId)}/events?conferenceDataVersion=1&sendUpdates=all`;
      const respuesta = await pedir(ruta, {
        id: cita.id,
        summary: cita.titulo,
        description: cita.descripcion,
        start: { dateTime: cita.inicio.toISOString() },
        end: { dateTime: cita.fin.toISOString() },
        attendees: [{ email: cita.invitado.email, displayName: cita.invitado.nombre }],
        guestsCanInviteOthers: false,
        guestsCanSeeOtherGuests: false,
        conferenceData: {
          createRequest: {
            requestId: cita.id,
            conferenceSolutionKey: { type: 'hangoutsMeet' },
          },
        },
      });
      // 409: ya existe un evento con ese id, es decir, un intento anterior sí llegó a Google.
      if (respuesta.status === 409) return { meet: null };
      if (!respuesta.ok) throw new Error(`Google no creó la cita (${respuesta.status})`);
      const evento = (await respuesta.json()) as { hangoutLink?: string };
      return { meet: evento.hangoutLink ?? null };
    },
  };
}
