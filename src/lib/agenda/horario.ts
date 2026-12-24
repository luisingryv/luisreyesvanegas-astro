// Horario de la llamada gratis de 20 minutos (Luis, 24 dic 2026): solo lunes y viernes, de
// 10:00 a 12:00, hora de Colombia. Funciones puras: reciben la hora actual y no leen nada de
// afuera. Para cerrar un día suelto basta un evento "Ocupado" en el calendario de Luis.
export const ZONA = 'America/Bogota';
// Colombia no cambia de hora: siempre UTC-5.
const DESFASE_HORAS = 5;

export const HORARIO = {
  /** Días de la semana como en Date: 1 es lunes y 5 es viernes. */
  dias: [1, 5],
  desde: 10,
  hasta: 12,
  minutos: 20,
  /** Se reserva con al menos estas horas de anticipación… */
  minimoHoras: 4,
  /** …y como mucho con estos días. */
  maximoDias: 30,
} as const;

export interface Intervalo {
  inicio: Date;
  fin: Date;
}

const MINUTO = 60_000;
const HORA = 60 * MINUTO;
const DIA = 24 * HORA;

export const finDeCupo = (inicio: Date) => new Date(inicio.getTime() + HORARIO.minutos * MINUTO);

/** Todos los cupos que se pueden pedir en este momento, sin mirar todavía el calendario. */
export function cuposDelHorario(ahora: Date): Date[] {
  const primero = ahora.getTime() + HORARIO.minimoHoras * HORA;
  const ultimo = ahora.getTime() + HORARIO.maximoDias * DIA;
  // Medianoche de hoy en Colombia, como fecha UTC.
  const local = new Date(ahora.getTime() - DESFASE_HORAS * HORA);
  const hoy = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate());
  const porDia = ((HORARIO.hasta - HORARIO.desde) * 60) / HORARIO.minutos;

  const cupos: Date[] = [];
  for (let d = 0; d <= HORARIO.maximoDias; d++) {
    const dia = hoy + d * DIA;
    if (!(HORARIO.dias as readonly number[]).includes(new Date(dia).getUTCDay())) continue;
    for (let n = 0; n < porDia; n++) {
      const inicio = dia + (HORARIO.desde + DESFASE_HORAS) * HORA + n * HORARIO.minutos * MINUTO;
      if (inicio >= primero && inicio <= ultimo) cupos.push(new Date(inicio));
    }
  }
  return cupos;
}

/** El cupo pedido existe en el horario. El navegador no decide: cualquier otra hora se rechaza. */
export const esCupoDelHorario = (inicio: Date, ahora: Date) =>
  cuposDelHorario(ahora).some((cupo) => cupo.getTime() === inicio.getTime());

export function quitarOcupados(cupos: Date[], ocupados: Intervalo[]): Date[] {
  return cupos.filter((inicio) => {
    const fin = finDeCupo(inicio);
    return !ocupados.some((o) => o.inicio < fin && o.fin > inicio);
  });
}
