// El poco formato que Mei usa en el chat: párrafos, listas cortas, negritas y enlaces. Lo demás se
// muestra tal como llega. Aquí solo se analiza; chat.ts crea los nodos con textContent, así que
// nada de lo que escriba Mei puede volverse HTML.

export type Trozo =
  | { t: 'texto'; v: string }
  | { t: 'negrita'; v: string }
  | { t: 'enlace'; v: string; href: string };
export type Parte = { t: 'parrafo'; trozos: Trozo[] } | { t: 'lista'; items: Trozo[][] };

/** Fuera del sitio, solo los dominios de Luis y sus aliados. */
const DOMINIOS = ['luisreyesvanegas.com', 'evolutecc.com', 'xnexaconnect.cl', 'wa.me'];

export function enlacePermitido(href: string): boolean {
  if (/^\/(?![/\\])/.test(href)) return true;
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return false;
  }
  return (
    url.protocol === 'https:' &&
    DOMINIOS.some((d) => url.hostname === d || url.hostname === `www.${d}`)
  );
}

/**
 * A veces el modelo escribe «¿Qte gustaría…?» por «¿Qué te gustaría…?» (24 dic 2026: en la mayoría
 * de las pruebas de una misma pregunta, y pedirle buena ortografía no lo evita). Se corrige en lo
 * que se muestra y se guarda para leer; lo que vuelve a la API queda como Mei lo escribió.
 */
export const corregir = (texto: string) => texto.replace(/\bQte\b/g, 'Qué te');

const MARCAS = /\*\*([^*\n]+)\*\*|\[([^\]\n]+)\]\(([^)\s]+)\)/g;

function trozos(linea: string): Trozo[] {
  const salida: Trozo[] = [];
  let desde = 0;
  for (const m of linea.matchAll(MARCAS)) {
    if (m.index > desde) salida.push({ t: 'texto', v: linea.slice(desde, m.index) });
    if (m[1] !== undefined) salida.push({ t: 'negrita', v: m[1] });
    // Un enlace a otro lado se queda en su texto.
    else if (enlacePermitido(m[3]!)) salida.push({ t: 'enlace', v: m[2]!, href: m[3]! });
    else salida.push({ t: 'texto', v: m[2]! });
    desde = m.index + m[0].length;
  }
  if (desde < linea.length) salida.push({ t: 'texto', v: linea.slice(desde) });
  return salida;
}

export function analizar(texto: string): Parte[] {
  const partes: Parte[] = [];
  let parrafo: string[] = [];
  const cerrar = () => {
    if (parrafo.length > 0) partes.push({ t: 'parrafo', trozos: trozos(parrafo.join('\n')) });
    parrafo = [];
  };
  for (const linea of corregir(texto).replace(/\r/g, '').split('\n')) {
    const item = /^\s*(?:[-*•]|\d+[.)])\s+(.+)$/.exec(linea);
    if (item) {
      cerrar();
      const ultima = partes.at(-1);
      if (ultima?.t === 'lista') ultima.items.push(trozos(item[1]!));
      else partes.push({ t: 'lista', items: [trozos(item[1]!)] });
    } else if (linea.trim() === '') cerrar();
    else parrafo.push(linea.trim());
  }
  cerrar();
  return partes;
}
