// La configuración de Mei. Sin ANTHROPIC_API_KEY o sin instrucciones en la base queda apagada, y el
// chat ofrece WhatsApp y el formulario.
import Anthropic from '@anthropic-ai/sdk';
import { ANTHROPIC_API_KEY, MEI_BASE_URL, MEI_LIMITE_DIARIO, MEI_MODELO } from 'astro:env/server';
import { MAX_CORRECCIONES, MAX_RESPUESTAS_DIA, MODELO_INICIAL } from '../../config/mei';
import type { Db } from '../db/cliente';
import { correccionesActivas, instruccionesVigentes } from '../db/mei';
import { conocimientoDelSitio } from './conocimiento';
import { instruccionesDeMei } from './instrucciones';

export const tieneLlave = () => Boolean(ANTHROPIC_API_KEY);
export const modeloDeMei = () => MEI_MODELO ?? MODELO_INICIAL;
export const limiteDiario = () => MEI_LIMITE_DIARIO ?? MAX_RESPUESTAS_DIA;

let cliente: Anthropic | undefined;
export function clienteDeMei(): Anthropic {
  cliente ??= new Anthropic({
    apiKey: ANTHROPIC_API_KEY,
    // Solo para las pruebas automáticas, que usan un servidor de mentira.
    ...(MEI_BASE_URL && { baseURL: MEI_BASE_URL }),
    timeout: 60_000,
    maxRetries: 1,
  });
  return cliente;
}

/** null si todavía no hay reglas guardadas: sin ellas Mei no responde. */
export async function instruccionesActuales(db: Db): Promise<string | null> {
  const reglas = await instruccionesVigentes(db);
  if (!reglas) return null;
  const [conocimiento, correcciones] = await Promise.all([
    conocimientoDelSitio(),
    correccionesActivas(db, MAX_CORRECCIONES),
  ]);
  return instruccionesDeMei(reglas, conocimiento, correcciones);
}
