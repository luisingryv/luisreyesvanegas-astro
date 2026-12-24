import type { ConversacionMei } from '../../../db/schema';
import { PRECIOS } from '../../config/mei';

/** Costo estimado de una conversación en US$; null si el modelo no está en la lista de precios. */
export function costoEstimado(
  c: Pick<
    ConversacionMei,
    'modelo' | 'tokensEntrada' | 'tokensSalida' | 'tokensCacheLeidos' | 'tokensCacheEscritos'
  >,
): number | null {
  const precio = c.modelo ? PRECIOS[c.modelo] : undefined;
  if (!precio) return null;
  const total =
    c.tokensEntrada * precio.entrada +
    c.tokensSalida * precio.salida +
    c.tokensCacheLeidos * precio.cacheLeido +
    c.tokensCacheEscritos * precio.cacheEscrito;
  return Math.round((total / 1e6) * 1e5) / 1e5;
}
