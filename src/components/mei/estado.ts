// Lo que el navegador recuerda de la conversación con Mei, hasta cerrar la pestaña, y si ella puede
// responder. Lo usan el chat y el atajo flotante, que decide si muestra el globito.
import type { EventoMei } from '../../lib/mei/responder';

export type DatosContacto = Extract<EventoMei, { t: 'contacto' }>['datos'];
export type Opinion = 'bien' | 'mal';
export interface Mensaje {
  de: 'tu' | 'mei';
  v: string;
  /** Número de la respuesta en la conversación; sin él no se puede opinar. */
  n?: number;
  opinion?: Opinion;
}
export interface Estado {
  clave?: string;
  mensajes: Mensaje[];
  /** Formulario abierto que la persona todavía no envía. */
  contacto?: DatosContacto;
  /** Globito que la persona tocó y todavía no contesta: es el último mensaje de la lista. */
  globo?: string;
}

const GUARDADO = 'mei';

export function leerEstado(): Estado {
  try {
    const estado = JSON.parse(sessionStorage.getItem(GUARDADO) ?? 'null') as Estado | null;
    if (Array.isArray(estado?.mensajes)) return estado;
  } catch {
    // Sin almacenamiento (modo privado) o con algo ilegible: se empieza de cero.
  }
  return { mensajes: [] };
}

export function guardarEstado(estado: Estado) {
  try {
    sessionStorage.setItem(GUARDADO, JSON.stringify(estado));
  } catch {
    // Sin almacenamiento, la conversación dura lo que dure la página.
  }
}

/** La persona ya le escribió a Mei en esta visita. */
export const yaConverso = () => leerEstado().mensajes.some((m) => m.de === 'tu');

let consulta: Promise<boolean> | undefined;
/** Si Mei puede responder. Se pregunta una sola vez por página. */
export function meiActiva(): Promise<boolean> {
  consulta ??= fetch('/api/mei')
    .then((r) => r.json() as Promise<{ activa: boolean }>)
    .then(({ activa }) => activa === true)
    .catch(() => false);
  return consulta;
}
