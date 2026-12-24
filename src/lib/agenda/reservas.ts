// Llamada gratis de 20 minutos: pedir la hora y confirmarla (24 dic 2026).
//   1. El formulario llega con el token de Turnstile ya comprobado (api/solicitudes.ts).
//   2. pedirReserva manda un correo con un enlace. Todavía no se aparta nada.
//   3. confirmarReserva toma la hora, crea la cita en Google con Meet e invita a la persona.
// Un bot tendría que pasar Turnstile y además abrir un correo real por cada hora.
import { createHash, randomBytes } from 'node:crypto';
import type { Idioma } from '../../../db/schema';
import type { Db } from '../db/cliente';
import {
  contarReservasDesde,
  cuposTomados,
  guardarReserva,
  marcarConfirmada,
  reservaPorToken,
  tieneLlamadaPendiente,
  tomarCupo,
} from '../db/reservas';
import type { Calendario } from './google';
import { cuposDelHorario, finDeCupo, quitarOcupados } from './horario';

const HORA = 60 * 60 * 1000;
/** Tope de correos de confirmación al día: que nadie use el sitio para mandar correos en masa. */
export const TOPE_DIARIO = 40;
/** El enlace del correo sirve un día, y nunca después de una hora antes de la llamada. */
const vencimiento = (ahora: Date, inicio: Date) =>
  new Date(Math.min(ahora.getTime() + 24 * HORA, inicio.getTime() - HORA));

export const hashDeToken = (token: string) => createHash('sha256').update(token).digest('hex');

export interface Persona {
  solicitudId: number;
  email: string;
  nombre: string;
  idioma: Idioma;
}

export interface TextosCita {
  titulo: string;
  detalle: string;
}

interface Servicios {
  db: Db;
  calendario: Calendario;
  ahora?: () => Date;
}

export async function cuposLibres({ db, calendario, ahora = () => new Date() }: Servicios) {
  const momento = ahora();
  const cupos = cuposDelHorario(momento);
  if (cupos.length === 0) return [];
  const [ocupados, tomados] = await Promise.all([
    calendario.ocupados(cupos[0]!, finDeCupo(cupos.at(-1)!)),
    cuposTomados(db, momento),
  ]);
  return quitarOcupados(cupos, [
    ...ocupados,
    ...tomados.map((inicio) => ({ inicio, fin: finDeCupo(inicio) })),
  ]);
}

export type ResultadoPedido = 'correo' | 'ya-tiene' | 'tope' | 'sin-correo';

/** Manda el enlace de confirmación. La hora ya se revisó con cuposLibres antes de guardar. */
export async function pedirReserva(
  persona: Persona,
  inicio: Date,
  {
    db,
    ahora = () => new Date(),
    enviar,
  }: {
    db: Db;
    ahora?: () => Date;
    enviar: (correo: { token: string; inicio: Date; vence: Date }) => Promise<boolean>;
  },
): Promise<ResultadoPedido> {
  const momento = ahora();
  if (await tieneLlamadaPendiente(db, persona.email, momento)) return 'ya-tiene';
  if ((await contarReservasDesde(db, new Date(momento.getTime() - 24 * HORA))) >= TOPE_DIARIO) {
    return 'tope';
  }
  const token = randomBytes(32).toString('base64url');
  const venceEn = vencimiento(momento, inicio);
  await guardarReserva(db, {
    ...persona,
    inicio,
    tokenHash: hashDeToken(token),
    venceEn,
    creadoEn: momento,
  });
  return (await enviar({ token, inicio, vence: venceEn })) ? 'correo' : 'sin-correo';
}

export type ResultadoConfirmacion =
  'confirmada' | 'ocupado' | 'vencido' | 'ya-tiene' | 'no-disponible';

export async function confirmarReserva(
  token: string,
  { db, calendario, ahora = () => new Date() }: Servicios,
  textos: (idioma: Idioma, nombre: string) => TextosCita,
): Promise<ResultadoConfirmacion> {
  const momento = ahora();
  const reserva = await reservaPorToken(db, hashDeToken(token));
  if (!reserva) return 'vencido';
  if (reserva.confirmadaEn) return 'confirmada';
  if (reserva.venceEn <= momento) return 'vencido';
  if (await tieneLlamadaPendiente(db, reserva.email, momento)) return 'ya-tiene';

  const fin = finDeCupo(reserva.inicio);
  try {
    // Si ya tenía la hora, un intento anterior falló a mitad de camino: se retoma desde ahí.
    if (!reserva.cupo) {
      const ocupados = await calendario.ocupados(reserva.inicio, fin);
      if (quitarOcupados([reserva.inicio], ocupados).length === 0) return 'ocupado';
      if (!(await tomarCupo(db, reserva.id, reserva.inicio))) return 'ocupado';
    }
    const { titulo, detalle } = textos(reserva.idioma, reserva.nombre);
    await calendario.crearCita({
      // Google acepta ids en minúsculas de a-v y 0-9: un SHA-256 en hexadecimal sirve.
      id: reserva.tokenHash,
      inicio: reserva.inicio,
      fin,
      titulo,
      descripcion: detalle,
      invitado: { email: reserva.email, nombre: reserva.nombre },
    });
  } catch (error) {
    console.error('[agenda] no se pudo confirmar la reserva:', (error as Error).message);
    return 'no-disponible';
  }
  await marcarConfirmada(db, reserva.id, momento);
  return 'confirmada';
}
