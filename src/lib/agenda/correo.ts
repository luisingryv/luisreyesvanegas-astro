// Correo con el enlace para confirmar la llamada. No repite nada de lo que la persona escribió en
// el formulario: así nadie puede usar el sitio para mandarle un mensaje suyo a otro correo.
import type { Dictionary } from '../../i18n/es';
import { ZONA } from './horario';

export const fechaLarga = (fecha: Date, idioma: string) =>
  new Intl.DateTimeFormat(idioma === 'es' ? 'es-CO' : idioma, {
    timeZone: ZONA,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'long',
  }).format(fecha);

export function correoDeConfirmacion(
  t: Dictionary['agenda'],
  { enlace, inicio, vence, idioma }: { enlace: string; inicio: Date; vence: Date; idioma: string },
) {
  return {
    subject: t.correoAsunto,
    text: [
      t.correoHola.replace('{fecha}', fechaLarga(inicio, idioma)),
      '',
      t.correoPide,
      enlace,
      '',
      t.correoVence.replace('{vence}', fechaLarga(vence, idioma)),
      t.correoIgnora,
      '',
      'Luis Reyes Vanegas',
      'https://luisreyesvanegas.com',
    ].join('\n'),
  };
}

/** Envía por Resend. false si no salió: la solicitud ya quedó guardada y Luis agenda a mano. */
export async function enviarCorreo(
  { apiKey, remitente, para }: { apiKey: string; remitente: string; para: string },
  correo: { subject: string; text: string },
  { fetcher = fetch }: { fetcher?: typeof fetch } = {},
): Promise<boolean> {
  try {
    const respuesta = await fetcher('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: remitente, to: [para], ...correo }),
      signal: AbortSignal.timeout(8_000),
    });
    if (!respuesta.ok) console.error('[agenda] Resend no envió la confirmación:', respuesta.status);
    return respuesta.ok;
  } catch (error) {
    console.error('[agenda] Resend no respondió:', (error as Error).message);
    return false;
  }
}
