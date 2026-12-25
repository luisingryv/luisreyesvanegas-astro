// Las conversaciones no se guardan más tiempo que el que dice la política de datos.
import { MESES_CONSERVACION } from '../../config/mei';
import type { Db } from '../db/cliente';
import { borrarConversacionesAntesDe } from '../db/mei';

export async function borrarVencidas(db: Db, ahora = new Date()): Promise<number> {
  const limite = new Date(ahora);
  limite.setUTCMonth(limite.getUTCMonth() - MESES_CONSERVACION);
  return borrarConversacionesAntesDe(db, limite);
}

const DIA = 24 * 60 * 60 * 1000;
let ultima = 0;

/**
 * Lo mismo, como mucho una vez al día y mientras la gente conversa: así el plazo se cumple aunque
 * la tarea programada (TAREAS_TOKEN) no esté configurada.
 */
export async function borrarVencidasUnaVezAlDia(db: Db, ahora = new Date()): Promise<void> {
  if (ahora.getTime() - ultima < DIA) return;
  ultima = ahora.getTime();
  await borrarVencidas(db, ahora);
}
