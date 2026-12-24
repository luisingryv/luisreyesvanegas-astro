// La frase del globito con que Mei invita a conversar (atajo flotante). Del navegador solo llega
// cuál tocó la persona, «consultoria.0» o «saludo»; la frase sale del diccionario, así que nadie
// puede hacerle creer a Mei que dijo otra cosa.
import type { Idioma } from '../../../db/schema';
import { getDictionary } from '../../i18n';
import type { RouteKey } from '../../i18n/routes';

/** Forma de `atajo.globos` en los diccionarios. */
export interface Globos {
  saludo: string;
  paginas: Partial<Record<RouteKey, readonly string[]>>;
}

export function fraseDelGlobo(globos: Globos, id: string): string | null {
  if (id === 'saludo') return globos.saludo;
  const [, pagina, n] = /^([a-zA-Z]+)\.(\d{1,2})$/.exec(id) ?? [];
  if (!pagina || !Object.hasOwn(globos.paginas, pagina)) return null;
  return globos.paginas[pagina as RouteKey]?.[Number(n)] ?? null;
}

export const globosDe = (idioma: Idioma): Globos => getDictionary(idioma).atajo.globos;
