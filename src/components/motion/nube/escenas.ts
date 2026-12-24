// Escenas de la página de Nube (24 dic 2026). Cada problema tiene dos cuadros: antes y después.
// Los casos tienen cuatro (contexto, hallazgo, decisión y resultado) y "Del boceto a la operación",
// uno por paso. Los textos llegan de src/content (puertas y consultoria.yaml).
import { suave, type Colocada, type Escena, type Linea, type Pieza } from '../maqueta/maqueta';
import { llenar } from '../../../lib/whatsapp';

export type NombrePieza =
  | 'usuarios'
  | 'entrada'
  | 'servidor'
  | 'datos'
  | 'replica'
  | 'disco'
  | 'factura'
  | 'creditos'
  | 'redPrivada'
  | 'camaras'
  | 'operadores'
  | 'carga'
  | 'cliente';
export type Nombres = Record<NombrePieza, string> & { pilares: string[] };
type Rotulos = Record<string, string>;
type Piezas = Record<string, Colocada>;
type Numero = (n: number) => string;

const lista = (n: number) => Array.from({ length: n }, (_, i) => i);

// El muro va en tramos cortos para que el orden de dibujo sea correcto: [id, x, y, ancho, fondo, orden].
const MURO: [string, number, number, number, number, number][] = [
  ...lista(5).flatMap((i): [string, number, number, number, number, number][] => [
    [`ma${i}`, -4 + i * 2, -3.85, 1.9, 0.22, -1],
    [`mb${i}`, -4 + i * 2, 3.85, 1.9, 0.22, 1],
  ]),
  ...lista(4).flatMap((i): [string, number, number, number, number, number][] => [
    [`mc${i}`, -4.85, -3 + i * 2, 0.22, 1.9, -1],
    [`md${i}`, 4.85, -3 + i * 2, 0.22, 1.9, 1],
  ]),
];

export function crearPiezas(n: Nombres): Record<string, Pieza> {
  const placa = { tipo: 'placa', h: 0.28, r: 1, c: 'hondo' } as const;
  const terreno = { tipo: 'placa', h: 0.2, r: 0.8, c: 'tenue' } as const;
  const datos = { tipo: 'datos', w: 1.7, d: 1.7, h: 1.4, r: 0.6, c: 'blanco' } as const;
  const barra = { w: 1.7, d: 1.7, r: 0.22 };
  const piezas: Record<string, Pieza> = {
    nube: { ...placa, w: 10, d: 8 },
    nube2: { ...placa, w: 6, d: 6 },
    red: { ...terreno, w: 5, d: 2.6 },
    red2: { ...terreno, w: 3, d: 2.6 },
    caja: { ...terreno, w: 3, d: 3 },
    canal: { nombre: 'iFood', w: 1.5, d: 1.5, h: 0.7, r: 0.4, c: 'celeste' },
    puerta: { nombre: n.entrada, w: 2.6, d: 0.8, h: 0.8, r: 0.2, c: 'celeste' },
    datos: { ...datos, nombre: n.datos },
    datos2: { ...datos, nombre: n.replica },
    disco: { nombre: n.disco, w: 2.2, d: 1.5, h: 0.6, r: 0.2, c: 'claro' },
    factura: { ...barra, nombre: n.factura, h: 5, c: 'azul' },
    credito: { ...barra, nombre: n.creditos, h: 2, c: 'celeste' },
    eje: { nombre: 'Transit Gateway', w: 1.7, d: 1.7, h: 1.1, r: 0.5, c: 'celeste' },
  };
  for (const i of lista(6)) {
    piezas[`gente${i}`] = { nombre: n.usuarios, w: 0.5, d: 0.5, h: 0.6, r: 0.25, c: 'blanco' };
    piezas[`pilar${i}`] = { nombre: n.pilares[i], w: 0.8, d: 0.8, h: 3, r: 0.4, c: 'medio' };
  }
  for (const i of lista(12)) {
    piezas[`s${i}`] = {
      tipo: 'servidor',
      nombre: n.servidor,
      w: 1.15,
      d: 1.15,
      h: 1.5,
      r: 0.16,
      c: 'azul',
    };
  }
  for (const [id, x, y, w, d, orden] of MURO) {
    piezas[id] = {
      nombre: n.redPrivada,
      x,
      y,
      w,
      d,
      h: 1,
      r: 0.08,
      c: 'claro',
      orden,
      sinSombra: true,
    };
  }
  for (const i of lista(4)) piezas[`cta${i}`] = { ...placa, w: 4.3, d: 4.3, r: 0.9 };
  for (const i of lista(3)) {
    piezas[`cli${i}`] = { nombre: n.cliente, w: 1.3, d: 1.3, h: 0.8, r: 0.3, c: 'blanco' };
  }
  return piezas;
}

// ─── Grupos de piezas ───────────────────────────────────────

const gente = (x: number, y: number): Piezas =>
  Object.fromEntries(
    lista(6).map((i) => [
      `gente${i}`,
      { x: x + ((i % 3) - 1) * 1.15, y: y + (i < 3 ? -0.45 : 0.5) },
    ]),
  );
/** Servidores: [número, x, y, alto]. */
const servidores = (cuales: number[][], extra: Colocada = {}): Piezas =>
  Object.fromEntries(
    cuales.map(([i, x, y, h], j) => [
      `s${i}`,
      { x, y, ...(h ? { h } : {}), ret: j * 0.035, ...extra },
    ]),
  );
// El tramo del frente donde va la puerta queda abierto.
const muros = (h: number): Piezas =>
  Object.fromEntries(
    MURO.filter(([id]) => id !== 'mb2').map(([id], j) => [
      id,
      { h, ret: (j % 9) * 0.03, a: h ? 1 : 0 },
    ]),
  );

const TRES = [
  [0, -2.4, 0.6],
  [1, 0, 0.6],
  [2, 2.4, 0.6],
];
const DOCE = lista(12).map((i) => [i, -3.3 + (i % 4) * 2.2, 1.7 - Math.floor(i / 4) * 1.75, 1.5]);
const internas: Record<string, Linea> = {
  d1: { de: 's0', a: 'datos', n: 1, v: 0.8 },
  d2: { de: 's1', a: 'disco', n: 1, v: 0.8, eje: 'y' },
};

// ─── Problemas ──────────────────────────────────────────────

const base: Piezas = {
  nube: {},
  ...servidores(TRES),
  datos: { x: -2.6, y: -2.2 },
  disco: { x: 0.6, y: -2.2 },
  caja: { x: 8.2, y: 0 },
};
const conRed: Piezas = { ...base, red: { x: 0, y: 7.4 }, ...gente(0, 7.4) };
const video = (n: number): Linea => ({
  de: 's1',
  a: [0, 7.4],
  n,
  v: 3.4,
  sep: 0.24,
  c: 'blanco',
});
const facturaAlta = { x: 8.2, y: 0, h: 5 };
const facturaBaja = { x: 8.2, y: 0, h: 2 };
const puertaCosto = { x: 0, y: 2.9 };
const lineasRemoto: Record<string, Linea> = {
  video: video(0.01),
  entra: { de: [0, 7.4], a: 's1', n: 1, v: 1 },
  ...internas,
};
/** US$10.000 es una barra de alto 5: el rótulo lee el alto de la pieza. */
const cuentaFactura = (texto: string, numero: Numero) => (_: number, pieza: { h: number }) =>
  llenar(texto, { valor: numero(Math.round(pieza.h * 20) * 100) });

const costo = (r: Rotulos, numero: Numero): Escena => ({
  camara: [1.6, 1.4, 1],
  cuadros: [
    { piezas: { ...conRed, factura: facturaAlta }, lineas: { video: video(9), ...internas } },
    {
      piezas: { ...conRed, factura: facturaBaja, puerta: puertaCosto },
      lineas: lineasRemoto,
    },
  ],
  rotulos: [
    { en: 'factura', fuerte: true, cuenta: cuentaFactura(r.factura!, numero), t: [-1, 2] },
    { en: 'red', texto: r.sale, t: [0, 0.35], lado: 'bajo' },
    { en: 'red', fuerte: true, texto: r.remoto, t: [0.8, 1], lado: 'bajo' },
  ],
});

const crecer = (r: Rotulos, numero: Numero): Escena => {
  const afuera: Piezas = { nube: {}, red: { x: -1.6, y: 7.4, w: 4.4 }, ...gente(-1.6, 7.4) };
  return {
    camara: [0.9, 1.1, 0.95],
    cuadros: [
      {
        piezas: {
          ...afuera,
          puerta: { x: 0, y: 3.1, w: 1.8 },
          s1: { x: -1.1, y: 1.7 },
          s2: { x: 1.1, y: 1.7 },
          datos: { x: 0, y: -2.9, h: 1.1 },
        },
        lineas: {
          a: { de: [-1.6, 7.4], a: 'puerta', n: 1, v: 1.1, eje: 'x' },
          b: { de: 'puerta', a: 'datos', n: 1, v: 1 },
        },
      },
      {
        piezas: {
          ...afuera,
          red2: { x: 3.6, y: 7.4 },
          canal: { x: 3.6, y: 7.4 },
          puerta: { x: 0, y: 3.1, w: 6.6 },
          ...servidores(DOCE),
          datos: { x: -1.4, y: -3, h: 1.4 },
          datos2: { x: 1.4, y: -3, h: 1.4 },
        },
        lineas: {
          a: { de: [-1.6, 7.4], a: [-1.6, 3.1], n: 2, v: 2, eje: 'x' },
          c: { de: [3.6, 7.4], a: [3.6, 3.1], n: 5, v: 3 },
          b: { de: 'puerta', a: [0, -3], n: 3, v: 2.4, sep: 0.3 },
        },
      },
    ],
    rotulos: [
      {
        en: 'nube',
        lado: 'cima',
        fuerte: true,
        // De unos 2.400 a unos 70.000 pedidos al mes.
        cuenta: (t) =>
          llenar(r.pedidos!, {
            valor: numero(Math.round((2400 * Math.pow(70000 / 2400, suave(t))) / 100) * 100),
          }),
        t: [-1, 2],
      },
      { en: 'red2', texto: r.canal, t: [0.75, 1], lado: 'bajo' },
    ],
  };
};

const programas = (r: Rotulos): Escena => ({
  camara: [2, -0.4, 1.12],
  cuadros: [
    { piezas: { ...base, factura: facturaAlta }, lineas: internas },
    {
      piezas: {
        ...base,
        factura: { ...facturaAlta, h: 2.4 },
        credito: { x: 8.2, y: 0, z: 2.95, h: 2.6, ret: 0 },
      },
      lineas: internas,
    },
  ],
  rotulos: [
    { en: 'factura', texto: r.pagas, t: [0, 0.4] },
    { en: 'credito', fuerte: true, texto: r.creditos, t: [0.8, 1] },
    { en: 'caja', texto: r.queda, lado: 'bajo', t: [0.8, 1] },
  ],
});

const migrar = (r: Rotulos): Escena => {
  const carga: [string, number, number][] = [
    ['s0', -1.5, 1.4],
    ['s1', 0.1, 1.4],
    ['s2', 1.7, 1.4],
    ['datos', -1.2, -1.2],
    ['disco', 1.2, -1.3],
  ];
  const en = (dx: number, extra: Colocada = {}): Piezas => ({
    nube: { x: -3.1, y: 3.1, w: 6.4, d: 6, c: 'tenue', ret: 0 },
    nube2: { x: 3.1, y: -3.1, w: 6.4, ret: 0 },
    ...Object.fromEntries(
      carga.map(([id, x, y], j) => [id, { x: x + dx, y: y - dx, ret: j * 0.085, ...extra }]),
    ),
  });
  return {
    camara: [0.4, 0.4, 1.05],
    cuadros: [{ piezas: en(-3.1) }, { piezas: en(3.1, { salto: 3 }) }],
    rotulos: [
      { en: 'nube', texto: r.actual, lado: 'bajo' },
      { en: 'nube2', texto: r.nueva, lado: 'bajo', fuerte: true },
    ],
  };
};

const buenas = (r: Rotulos): Escena => {
  const lugares: [number, number, number][] = [
    [-3.6, 3, 3],
    [0, 3, 1.2],
    [3.6, 3, 2.3],
    [4.2, 1, 3],
    [4.2, -1.2, 0.7],
    [4.2, -3.2, 1.9],
  ];
  const plataforma: Piezas = {
    caja: { w: 11, d: 9, r: 1.4 },
    nube: { z: 3.28 },
    ...servidores(
      [
        [0, -2.6, 1.2],
        [1, 0, 1.2],
        [2, 2.6, 1.2],
      ],
      { z: 3.28 },
    ),
    datos: { x: -1.6, y: -1.8, z: 3.28 },
    disco: { x: 1.4, y: -1.8, z: 3.28 },
  };
  const pilares = (firmes: boolean): Piezas =>
    Object.fromEntries(
      lugares.map(([x, y, h], i): [string, Colocada] => [
        `pilar${i}`,
        firmes
          ? { x, y, h: 3, c: h < 3 ? 'celeste' : 'medio', ret: i * 0.06 }
          : { x, y, h, c: h < 3 ? 'claro' : 'medio' },
      ]),
    );
  return {
    camara: [0.4, -1.4, 1.02],
    cuadros: [
      { piezas: { ...plataforma, ...pilares(false) } },
      { piezas: { ...plataforma, ...pilares(true) } },
    ],
    rotulos: [
      { en: 'caja', texto: r.pocos, lado: 'bajo', t: [0, 0.3] },
      { en: 'caja', fuerte: true, texto: r.seis, lado: 'bajo', t: [0.8, 1] },
    ],
  };
};

const segura = (r: Rotulos): Escena => {
  const comunes: Piezas = {
    red: { x: 0, y: 7.4, w: 7 },
    ...gente(0, 7.4),
    nube: {},
    ...servidores(TRES),
    datos: { x: -2.4, y: -2 },
    disco: { x: 0.8, y: -2 },
  };
  const directa = (x: number, a: string, via?: [number, number][]): Linea => ({
    de: [x, 7.4],
    ...(via ? { via } : {}),
    a,
    n: 1,
    v: 1.6,
    c: 'blanco',
  });
  return {
    camara: [0.4, 1.7, 1.02],
    cuadros: [
      {
        piezas: { ...comunes, ...muros(0) },
        lineas: {
          a: directa(-2.4, 's0'),
          b: directa(0, 's1'),
          c: directa(2.4, 's2'),
          d: directa(-3.4, 'datos', [[-3.4, -2]]),
          e: directa(1.2, 'disco', [[1.2, -2]]),
        },
      },
      {
        piezas: {
          ...comunes,
          ...muros(1.1),
          puerta: { x: 0, y: 3.85, w: 1.9, d: 0.6, h: 1.5 },
        },
        lineas: {
          b: { de: [0, 7.4], a: 's1', n: 1, v: 1.2, c: 'celeste' },
          f: { de: 's1', a: 's0', n: 1, v: 0.9 },
          g: { de: 's1', a: 's2', n: 1, v: 0.9 },
          d1: { de: 's0', a: 'datos', n: 1, v: 0.9 },
        },
      },
    ],
    rotulos: [
      { en: 'red', texto: r.abiertas, t: [0, 0.3], lado: 'bajo' },
      { en: 'red', fuerte: true, texto: r.una, t: [0.8, 1], lado: 'bajo' },
    ],
  };
};

const PROBLEMAS = { costo, crecer, programas, migrar, buenas, segura };
export type EscenaNube = keyof typeof PROBLEMAS;
export const crearProblema = (escena: EscenaNube, rotulos: Rotulos, numero: Numero): Escena =>
  PROBLEMAS[escena](rotulos, numero);

// ─── Casos ──────────────────────────────────────────────────

const utpn = (r: Rotulos, n: Nombres, numero: Numero): Escena => {
  const antes: Piezas = { ...conRed, factura: facturaAlta };
  return {
    camara: [1.6, 1.4, 1],
    nombres: { gente: n.operadores, s1: n.camaras },
    cuadros: [
      { piezas: antes, lineas: internas },
      { piezas: antes, lineas: { video: video(9), ...internas } },
      { piezas: { ...antes, puerta: puertaCosto }, lineas: lineasRemoto },
      { piezas: { ...conRed, factura: facturaBaja, puerta: puertaCosto }, lineas: lineasRemoto },
    ],
    rotulos: [
      { en: 'factura', fuerte: true, cuenta: cuentaFactura(r.factura!, numero), t: [-1, 4] },
      { en: 'red', texto: r.sale, lado: 'bajo', fuerte: true, t: [0.85, 1.25] },
      { en: 'red', texto: r.remoto, lado: 'bajo', t: [1.85, 3] },
    ],
  };
};

const glasslake = (r: Rotulos, n: Nombres): Escena => {
  const suelto: Piezas = {
    nube: {},
    s0: { x: -3, y: -1.4 },
    s1: { x: -0.2, y: 0.2 },
    s2: { x: 2.6, y: -0.4 },
    s3: { x: 3.4, y: 1.7 },
    s4: { x: -2.6, y: 2 },
    s5: { x: 0.4, y: 2.4 },
    datos: { x: -1.4, y: -2.6 },
    disco: { x: 2.2, y: -2.6 },
  };
  const centros = [
    [-2.7, -2.7],
    [2.7, -2.7],
    [-2.7, 2.7],
    [2.7, 2.7],
  ] as const;
  const clientes: Piezas = {
    cli0: { x: -2.8, y: 7.5 },
    cli1: { x: 0.1, y: 7.5 },
    cli2: { x: 3, y: 7.5 },
  };
  const ordenado: Piezas = {
    ...Object.fromEntries(centros.map(([x, y], i) => [`cta${i}`, { x, y, ret: 0 }])),
    s0: { x: -3.6, y: -2.7 },
    s1: { x: -2, y: -2.7 },
    s2: { x: 2.2, y: 2.9 },
    s3: { x: 3.8, y: 2.9 },
    s4: { x: -3.4, y: 2.9 },
    s5: { x: -1.8, y: 2.9 },
    datos: { x: 2.9, y: -2.9 },
    disco: { x: 2.9, y: -1.2, d: 1 },
    ...clientes,
    eje: { x: 0, y: 0 },
  };
  const alEje = (i: number, x: number): Linea => ({
    de: `cli${i}`,
    via: [
      [x, 5.5],
      [0, 5.5],
    ],
    a: [0, 5.5],
    n: 1,
    v: 1.4,
  });
  const porElEje: Record<string, Linea> = {
    ...Object.fromEntries(
      centros.map(([x, y], i): [string, Linea] => [
        `q${i}`,
        { de: 'eje', via: [[0, y * 0.82]], a: [x * 0.5, y * 0.82], n: 1, v: 1.2 },
      ]),
    ),
    k1: { de: [0, 7.5], a: 'eje', n: 1, v: 1.4 },
    k0: alEje(0, -2.8),
    k2: alEje(2, 3),
  };
  const directas: [string, number][] = [
    ['s4', -2.6],
    ['s0', -3],
    ['s1', -0.2],
    ['s5', 0.4],
    ['s3', 3.4],
    ['s2', 2.6],
  ];
  return {
    camara: [0.4, 1.7, 1],
    nombres: { s: n.carga },
    cuadros: [
      { piezas: suelto },
      {
        piezas: { ...suelto, ...clientes },
        lineas: Object.fromEntries(
          directas.map(([a, x], i): [string, Linea] => [
            `x${i}`,
            { de: [x, 7.5], a, n: 1, v: 1.6, c: 'blanco' },
          ]),
        ),
      },
      { piezas: ordenado, lineas: porElEje },
      {
        piezas: {
          ...ordenado,
          credito: { x: -2.7, y: -2.7, z: 2.3, w: 3.2, d: 1.5, h: 0.5, ret: 0 },
        },
        lineas: porElEje,
      },
    ],
    rotulos: [
      { en: 'cli2', texto: r.directas, lado: 'bajo', t: [0.85, 1.2] },
      { en: 'cli2', texto: r.orden, lado: 'bajo', t: [1.85, 2.2] },
      { en: 'credito', fuerte: true, texto: r.creditos, t: [2.85, 4] },
    ],
  };
};

/** Maqueta de cada caso, por el id de su archivo en src/content/casos. */
const CASOS: Record<string, (r: Rotulos, n: Nombres, numero: Numero) => Escena> = {
  utpn,
  glasslake,
};
export const crearCaso = (id: string, rotulos: Rotulos, nombres: Nombres, numero: Numero) =>
  CASOS[id]?.(rotulos, nombres, numero);

// ─── Cómo trabajo ───────────────────────────────────────────

/** La misma maqueta en cuatro estados: boceto torcido, plano, construida y en operación. */
export function crearPasos(): Escena {
  const partes: [string, Colocada][] = [
    ['nube', {}],
    ['puerta', { x: 0, y: 2.9 }],
    ['s0', { x: -2.4, y: 0.6 }],
    ['s1', { x: 0, y: 0.6 }],
    ['s2', { x: 2.4, y: 0.6 }],
    ['datos', { x: -1.6, y: -2.2 }],
    ['disco', { x: 1.6, y: -2.2 }],
  ];
  // En el boceto las piezas están corridas y con medidas que no son.
  const torcidas: Piezas = {
    puerta: { x: -1, w: 1.6 },
    s0: { x: -2.9, y: 1.3, h: 1.9 },
    s1: { x: 0.5, y: -0.2, h: 0.7 },
    s2: { x: 2, y: 1.5, h: 1.2 },
    datos: { x: -0.6 },
    disco: { x: 2.9, y: -1.4 },
  };
  const cuadro = (extra: (id: string, j: number) => Colocada) => ({
    piezas: Object.fromEntries(partes.map(([id, lugar], j) => [id, { ...lugar, ...extra(id, j) }])),
  });
  return {
    cuadros: [
      cuadro((id) => ({ ...torcidas[id], s: 0 })),
      cuadro(() => ({ s: 0 })),
      cuadro((_, j) => ({ s: 1, ret: j * 0.08 })),
      {
        ...cuadro(() => ({ s: 1, ret: 0 })),
        lineas: {
          a: { de: [0, 5], a: 's1', n: 3, v: 2 },
          b: { de: 's1', a: 's0', n: 1, v: 1.2 },
          c: { de: 's1', a: 's2', n: 1, v: 1.2 },
          d: { de: 's0', a: 'datos', n: 1, v: 1.2, eje: 'y' },
          e: { de: 's2', a: 'disco', n: 1, v: 1.2, eje: 'y' },
        },
      },
    ],
  };
}
