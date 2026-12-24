// Las conversaciones no se guardan más tiempo que el que dice la política de datos.
import { MESES_CONSERVACION } from '../../config/mei';
import type { Db } from '../db/cliente';
import { borrarConversacionesAntesDe } from '../db/mei';

export async function borrarVencidas(db: Db, ahora = new Date()): Promise<number> {
  const limite = new Date(ahora);
  limite.setUTCMonth(limite.getUTCMonth() - MESES_CONSERVACION);
  return borrarConversacionesAntesDe(db, limite);
}
