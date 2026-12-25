import { describe, expect, it, vi } from 'vitest';
import { correoDeConfirmacion } from '../../src/lib/agenda/correo';
import { crearCalendarioGoogle } from '../../src/lib/agenda/google';
import { cuposDelHorario, esCupoDelHorario, quitarOcupados } from '../../src/lib/agenda/horario';
import { es } from '../../src/i18n/es';

// Jueves 24 de diciembre de 2026, 3:00 p. m. en Colombia.
const JUEVES = new Date('2026-12-24T20:00:00Z');
const enColombia = (d: Date) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/Bogota',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);

describe('horario de la llamada gratis', () => {
  it('solo ofrece lunes y viernes, de 10:00 a 12:00 de Colombia, cada 20 minutos', () => {
    const horas = new Set(cuposDelHorario(JUEVES).map(enColombia));
    const esperadas = ['Mon', 'Fri'].flatMap((dia) =>
      ['10:00', '10:20', '10:40', '11:00', '11:20', '11:40'].map((h) => `${dia} ${h}`),
    );
    expect([...horas].map((h) => h.replace(',', '')).sort()).toEqual(esperadas.sort());
  });

  it('respeta las 4 horas de anticipación y los 30 días', () => {
    // Viernes 7:00 a. m.: las 10:40 ya no alcanzan, las 11:00 sí.
    const cupos = cuposDelHorario(new Date('2026-12-25T12:00:00Z'));
    expect(cupos[0]).toEqual(new Date('2026-12-25T16:00:00Z'));
    expect(cupos.at(-1)!.getTime()).toBeLessThanOrEqual(Date.parse('2027-01-24T12:00:00Z'));
  });

  it('usa el día de Colombia aunque en UTC ya sea el siguiente', () => {
    // Domingo 8:00 p. m. en Colombia es lunes 1:00 a. m. en UTC.
    expect(cuposDelHorario(new Date('2026-12-28T01:00:00Z'))[0]).toEqual(
      new Date('2026-12-28T15:00:00Z'),
    );
  });

  it('rechaza horas que no son del horario', () => {
    expect(esCupoDelHorario(new Date('2026-12-28T15:20:00Z'), JUEVES)).toBe(true);
    expect(esCupoDelHorario(new Date('2026-12-28T15:10:00Z'), JUEVES)).toBe(false);
    expect(esCupoDelHorario(new Date('2026-12-29T15:00:00Z'), JUEVES)).toBe(false);
    expect(esCupoDelHorario(new Date('2026-12-28T17:00:00Z'), JUEVES)).toBe(false);
  });

  it('quita lo que choca con el calendario y deja lo que solo toca el borde', () => {
    const cupos = [15, 16].flatMap((h) =>
      [0, 20, 40].map((m) => new Date(Date.UTC(2026, 11, 28, h, m))),
    );
    const libres = quitarOcupados(cupos, [
      { inicio: new Date('2026-12-28T15:30:00Z'), fin: new Date('2026-12-28T16:00:00Z') },
    ]);
    expect(libres.map((c) => c.toISOString().slice(11, 16))).toEqual([
      '15:00',
      '16:00',
      '16:20',
      '16:40',
    ]);
  });
});

const credenciales = {
  clienteId: 'id',
  clienteSecreto: 'secreto',
  tokenDeRenovacion: 'renovar',
  calendarioId: 'llamadas@group.calendar.google.com',
};
const json = (cuerpo: unknown, status = 200) => Response.json(cuerpo, { status });
const google = (responder: (url: string, cuerpo: unknown) => Response) => {
  const fetcher = vi.fn(async (url: string | URL | Request, init?: RequestInit) =>
    String(url).includes('oauth2')
      ? json({ access_token: 'acceso', expires_in: 3600 })
      : responder(String(url), JSON.parse(String(init?.body))),
  );
  return {
    fetcher,
    calendario: crearCalendarioGoogle(credenciales, { fetcher: fetcher as typeof fetch }),
  };
};
const desde = new Date('2026-12-28T15:00:00Z');
const hasta = new Date('2026-12-28T17:00:00Z');

describe('Google Calendar', () => {
  it('lee lo ocupado de los dos calendarios y renueva el permiso una sola vez', async () => {
    const { calendario, fetcher } = google(() =>
      json({
        calendars: {
          primary: { busy: [{ start: '2026-12-28T15:00:00Z', end: '2026-12-28T15:30:00Z' }] },
          [credenciales.calendarioId]: { busy: [] },
        },
      }),
    );
    expect(await calendario.ocupados(desde, hasta)).toEqual([
      { inicio: desde, fin: new Date('2026-12-28T15:30:00Z') },
    ]);
    await calendario.ocupados(desde, hasta);
    expect(fetcher.mock.calls.filter(([u]) => String(u).includes('oauth2'))).toHaveLength(1);
  });

  it('si no puede leer un calendario falla, en lugar de ofrecer horas ocupadas', async () => {
    const { calendario } = google(() =>
      json({
        calendars: {
          primary: { errors: [{ reason: 'notFound' }], busy: [] },
          [credenciales.calendarioId]: { busy: [] },
        },
      }),
    );
    await expect(calendario.ocupados(desde, hasta)).rejects.toThrow();
  });

  it('crea la cita con Meet, invita a la persona y tolera repetir la petición', async () => {
    const cita = {
      id: 'abc123',
      inicio: desde,
      fin: new Date('2026-12-28T15:20:00Z'),
      titulo: 'Llamada',
      descripcion: 'Detalle',
      invitado: { email: 'ana@ejemplo.com', nombre: 'Ana' },
    };
    let visto: { url: string; cuerpo: Record<string, unknown> } | undefined;
    const { calendario } = google((url, cuerpo) => {
      visto = { url, cuerpo: cuerpo as Record<string, unknown> };
      return json({ hangoutLink: 'https://meet.google.com/x' });
    });
    expect(await calendario.crearCita(cita)).toEqual({ meet: 'https://meet.google.com/x' });
    expect(visto!.url).toContain('conferenceDataVersion=1&sendUpdates=all');
    expect(visto!.cuerpo).toMatchObject({
      id: 'abc123',
      attendees: [{ email: 'ana@ejemplo.com' }],
      conferenceData: { createRequest: { conferenceSolutionKey: { type: 'hangoutsMeet' } } },
    });
    const repetida = google(() => json({}, 409));
    expect(await repetida.calendario.crearCita(cita)).toEqual({ meet: null });
  });
});

it('el correo de confirmación lleva la hora de Colombia y el enlace', () => {
  const { subject, text } = correoDeConfirmacion(es.agenda, {
    enlace: 'https://luisreyesvanegas.com/es/agenda/confirmar?t=x',
    inicio: desde,
    vence: new Date('2026-12-28T14:00:00Z'),
    idioma: 'es',
  });
  expect(subject).toBe(es.agenda.correoAsunto);
  expect(text).toContain('lunes, 28 de diciembre');
  expect(text).toMatch(/10:00 a\.\sm\. hora estándar de Colombia/);
  expect(text).toContain('https://luisreyesvanegas.com/es/agenda/confirmar?t=x');
  expect(text).not.toMatch(/\{\w+\}/);
});
