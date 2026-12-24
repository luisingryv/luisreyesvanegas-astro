// Mensaje con el que se abre WhatsApp (Luis, 24 dic 2026): dice de qué página viene la persona,
// para saberlo de entrada. Los textos están en src/i18n (whatsapp). Lo usan el servidor (enlaces
// de cada página) y el navegador (el formulario corto lo completa con lo que la persona elige).
import type { Dictionary } from '../i18n';
import type { RouteKey } from '../i18n/routes';

export type TextosWhatsapp = Dictionary['whatsapp'];
type Pagina = { de: string; quiero: string };

export const llenar = (plantilla: string, valores: Record<string, string>) =>
  plantilla.replace(/\{(\w+)\}/g, (_, clave: string) => valores[clave] ?? '');

/** Textos de una página; las que no tienen uno propio usan el general. */
export function paginaDeWhatsapp(textos: TextosWhatsapp, ruta?: RouteKey): Pagina {
  const paginas: Partial<Record<RouteKey, Pagina>> = textos.paginas;
  return (ruta && paginas[ruta]) ?? textos.general;
}

interface Partes {
  ruta?: RouteKey;
  nombre?: string;
  /** Lo que quiere la persona. Por defecto, el de la página. */
  quiero?: string;
  /** Tema que eligió ("optimizar costos"): cambia lo que quiere. */
  tema?: string;
  /** Caso que estaba viendo: cambia lo que quiere. */
  caso?: string;
  /** Una frase más al final. */
  ademas?: string;
}

export function mensajeDeWhatsapp(
  textos: TextosWhatsapp,
  { ruta, nombre, quiero, tema, caso, ademas }: Partes = {},
): string {
  const { de, quiero: porDefecto } = paginaDeWhatsapp(textos, ruta);
  const saludo = nombre ? llenar(textos.conNombre, { nombre, de }) : llenar(textos.hola, { de });
  const pide =
    quiero ??
    (caso ? llenar(textos.caso, { caso }) : tema ? llenar(textos.tema, { tema }) : porDefecto);
  return [saludo, pide, ademas].filter(Boolean).join(' ');
}

/** Agrega el mensaje a la dirección de wa.me. */
export function enlaceDeWhatsapp(url: string, mensaje: string): string {
  return `${url}?text=${encodeURIComponent(mensaje)}`;
}
