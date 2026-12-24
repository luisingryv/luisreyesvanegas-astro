// Reservas de la llamada gratis. La hora se toma al confirmar: `cupo` es único en la base, así
// que dos personas nunca quedan a la misma hora aunque confirmen al tiempo.
import { and, count, eq, gt, gte, isNotNull, isNull } from 'drizzle-orm';
import { reservas, type Reserva } from '../../../db/schema';
import type { Db } from './cliente';
import { normalizarEmail } from './solicitudes';

export async function guardarReserva(
  db: Db,
  datos: Pick<
    Reserva,
    'solicitudId' | 'email' | 'nombre' | 'idioma' | 'inicio' | 'tokenHash' | 'venceEn' | 'creadoEn'
  >,
): Promise<void> {
  await db.insert(reservas).values({ ...datos, email: normalizarEmail(datos.email) });
}

export async function reservaPorToken(db: Db, tokenHash: string): Promise<Reserva | undefined> {
  return db.query.reservas.findFirst({ where: eq(reservas.tokenHash, tokenHash) });
}

/** La persona ya tiene una llamada confirmada que todavía no ocurre. */
export async function tieneLlamadaPendiente(db: Db, email: string, ahora: Date): Promise<boolean> {
  const fila = await db.query.reservas.findFirst({
    columns: { id: true },
    where: and(
      eq(reservas.email, normalizarEmail(email)),
      isNotNull(reservas.confirmadaEn),
      gt(reservas.inicio, ahora),
    ),
  });
  return fila !== undefined;
}

/** Horas ya tomadas desde la fecha dada. */
export async function cuposTomados(db: Db, desde: Date): Promise<Date[]> {
  const filas = await db
    .select({ cupo: reservas.cupo })
    .from(reservas)
    .where(gte(reservas.cupo, desde));
  return filas.map((f) => f.cupo!);
}

export async function contarReservasDesde(db: Db, desde: Date): Promise<number> {
  const [fila] = await db
    .select({ total: count() })
    .from(reservas)
    .where(gte(reservas.creadoEn, desde));
  return fila?.total ?? 0;
}

/** Toma la hora para esta reserva. false si otra persona la tomó primero. */
export async function tomarCupo(db: Db, id: number, inicio: Date): Promise<boolean> {
  try {
    await db
      .update(reservas)
      .set({ cupo: inicio })
      .where(and(eq(reservas.id, id), isNull(reservas.cupo)));
    return true;
  } catch (error) {
    const e = error as { code?: string; cause?: { code?: string } };
    if ((e.cause?.code ?? e.code) === 'ER_DUP_ENTRY') return false;
    throw error;
  }
}

export async function marcarConfirmada(db: Db, id: number, momento: Date): Promise<void> {
  await db.update(reservas).set({ confirmadaEn: momento }).where(eq(reservas.id, id));
}
