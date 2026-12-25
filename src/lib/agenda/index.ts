// La agenda solo se enciende completa: Google para las horas, Turnstile para frenar bots y Resend
// para confirmar. Si falta una pieza, el formulario sigue recibiendo datos sin ofrecer horas.
import {
  AVISO_CORREO_REMITENTE,
  GOOGLE_CALENDARIO_LLAMADAS,
  GOOGLE_CLIENTE_ID,
  GOOGLE_CLIENTE_SECRETO,
  GOOGLE_TOKEN_RENOVACION,
  RESEND_API_KEY,
  TURNSTILE_SECRET_KEY,
} from 'astro:env/server';
import { TURNSTILE_SITE_KEY } from 'astro:env/client';
import { crearCalendarioGoogle, type Calendario } from './google';

export interface Agenda {
  calendario: Calendario;
  resend: { apiKey: string; remitente: string };
}

let agenda: Agenda | null | undefined;

export function getAgenda(): Agenda | null {
  if (agenda !== undefined) return agenda;
  const completa =
    GOOGLE_CLIENTE_ID &&
    GOOGLE_CLIENTE_SECRETO &&
    GOOGLE_TOKEN_RENOVACION &&
    GOOGLE_CALENDARIO_LLAMADAS &&
    TURNSTILE_SITE_KEY &&
    TURNSTILE_SECRET_KEY &&
    RESEND_API_KEY &&
    AVISO_CORREO_REMITENTE;
  agenda = completa
    ? {
        calendario: crearCalendarioGoogle({
          clienteId: GOOGLE_CLIENTE_ID!,
          clienteSecreto: GOOGLE_CLIENTE_SECRETO!,
          tokenDeRenovacion: GOOGLE_TOKEN_RENOVACION!,
          calendarioId: GOOGLE_CALENDARIO_LLAMADAS!,
        }),
        resend: { apiKey: RESEND_API_KEY!, remitente: AVISO_CORREO_REMITENTE! },
      }
    : null;
  return agenda;
}
