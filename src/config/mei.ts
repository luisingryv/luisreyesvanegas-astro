// Mei atiende a los visitantes del sitio (Luis, 24 dic 2026). Topes para que nadie la use para
// otra cosa y para que el gasto de la API tenga un máximo conocido.

/** Caracteres por mensaje del visitante. */
export const MAX_CARACTERES = 1000;
/** Mensajes del visitante por conversación. Después, WhatsApp o el formulario. */
export const MAX_MENSAJES = 30;
/** Respuestas de Mei al día en todo el sitio (MEI_LIMITE_DIARIO lo cambia). */
export const MAX_RESPUESTAS_DIA = 300;
/** Por visitante (IP, solo en memoria: nunca se guarda). */
export const MAX_POR_HORA = { mensajes: 40, conversaciones: 6, contactos: 5 } as const;
/** Tope de cada respuesta, en tokens. Incluye lo que Mei razona antes de escribir. */
export const MAX_TOKENS = 2500;
/** Vueltas a la API por mensaje: Mei usa una herramienta y luego escribe. */
export const MAX_VUELTAS = 3;
/** Correcciones de Luis que entran en las instrucciones. */
export const MAX_CORRECCIONES = 60;

/** Meses sin actividad que se conserva una conversación: el plazo de la política de datos. */
export const MESES_CONSERVACION = 24;

export const MODELO_INICIAL = 'claude-opus-5-6';

/** Precio en US$ por millón de tokens, 24 dic 2026 (platform.claude.com/docs, Pricing). */
export const PRECIOS: Record<
  string,
  { entrada: number; salida: number; cacheLeido: number; cacheEscrito: number }
> = {
  'claude-opus-5-6': { entrada: 4, salida: 20, cacheLeido: 0.2, cacheEscrito: 5 },
  'claude-sonnet-5-6': { entrada: 2, salida: 10, cacheLeido: 0.1, cacheEscrito: 2.5 },
  'claude-haiku-5-5': { entrada: 0.1, salida: 0.5, cacheLeido: 0.01, cacheEscrito: 0.125 },
};
