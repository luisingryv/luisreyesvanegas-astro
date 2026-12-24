// Formas y colores de los avatares (24 dic 2026). La estrella azul es Mei; las demás formas y
// colores muestran cómo sería el avatar de otra empresa. Este archivo lo usan el dibujo plano
// (servidor, sin JavaScript) y la figura en 3D (navegador), por eso la paleta de los avatares vive
// aquí y no en las variables CSS: es un dato del producto, no un color del sitio.

export const TAU = Math.PI * 2;
export const rad = (grados: number) => (grados * Math.PI) / 180;

/** Elevación suave alrededor de un ángulo (en grados). */
const loma = (t: number, grados: number, ancho: number) => {
  let d = Math.abs(t - rad(grados)) % TAU;
  if (d > Math.PI) d = TAU - d;
  return Math.exp(-((d / ancho) ** 2));
};

// La nube es la unión de cuatro círculos (x, y, radio) con la base plana.
const CIRCULOS = [
  [0, 0.02, 0.6],
  [-0.02, 0.36, 0.5],
  [-0.56, -0.1, 0.42],
  [0.58, -0.06, 0.46],
] as const;
const radioNube = (t: number) => {
  const c = Math.cos(t);
  const s = Math.sin(t);
  let suma = 0;
  for (const [x, y, q] of CIRCULOS) {
    const m = x * c + y * s;
    const e = q * q - x * x - y * y + m * m;
    if (e >= 0) suma += Math.max(0, m + Math.sqrt(e)) ** 16;
  }
  const r = suma ** (1 / 16);
  return s < -0.05 ? (r ** -10 + (0.54 / -s) ** -10) ** -0.1 : r;
};

export interface Forma {
  /** Radio del contorno en cada ángulo. */
  radio: (t: number) => number;
  /** Ángulo de las cinco puntas: arriba, izquierda, derecha, pierna izquierda, pierna derecha. */
  puntas: readonly number[];
  /** Cuánto se dobla cada punta con los gestos. */
  fuerza: readonly number[];
  ancho: number;
}

const PUNTAS = [90, 162, 18, 234, 306] as const;

export const FORMAS = {
  estrella: {
    radio: (t) => 0.6 + 0.4 * ((1 + Math.cos(5 * (t - Math.PI / 2))) / 2) ** 1.05,
    puntas: PUNTAS,
    fuerza: [1, 1, 1, 1, 1],
    ancho: 0.62,
  },
  nube: { radio: radioNube, puntas: PUNTAS, fuerza: [0.3, 0.5, 0.5, 0.2, 0.2], ancho: 0.6 },
  gota: {
    radio: (t) => 0.74 + 0.3 * loma(t, 90, 0.4) + 0.04 * loma(t, 270, 1),
    puntas: PUNTAS,
    fuerza: [1.1, 0.4, 0.4, 0.3, 0.3],
    ancho: 0.62,
  },
  flor: {
    radio: (t) => 0.7 + 0.24 * ((1 + Math.cos(6 * (t - Math.PI / 2))) / 2) ** 0.7,
    puntas: [90, 150, 30, 210, 330],
    fuerza: [0.8, 0.8, 0.8, 0.6, 0.6],
    ancho: 0.52,
  },
  orejas: {
    radio: (t) =>
      0.74 +
      0.3 * loma(t, 122, 0.25) +
      0.3 * loma(t, 58, 0.25) +
      0.05 * loma(t, 236, 0.3) +
      0.05 * loma(t, 304, 0.3),
    puntas: [90, 122, 58, 236, 304],
    fuerza: [0, 0.8, 0.8, 0.5, 0.5],
    ancho: 0.42,
  },
  bloque: {
    radio: (t) => 0.77 / (Math.abs(Math.cos(t)) ** 5 + Math.abs(Math.sin(t)) ** 5) ** 0.2,
    puntas: PUNTAS,
    fuerza: [0.3, 0.5, 0.5, 0.4, 0.4],
    ancho: 0.6,
  },
} as const satisfies Record<string, Forma>;
export type NombreForma = keyof typeof FORMAS;

/** cuerpo, brillo, sombra y ojos de la figura; fondo es el color de la sección que la rodea. */
export const COLORES = {
  azul: {
    cuerpo: '#b4dcff',
    brillo: '#00a7ff',
    sombra: '#0055c2',
    ojos: '#0b1d4a',
    fondo: '#0055c2',
  },
  coral: {
    cuerpo: '#ffc4b3',
    brillo: '#ff5a36',
    sombra: '#b3261e',
    ojos: '#3d0f0a',
    fondo: '#8f2417',
  },
  verde: {
    cuerpo: '#b9efcd',
    brillo: '#00c26a',
    sombra: '#00693e',
    ojos: '#06301f',
    fondo: '#00573a',
  },
  violeta: {
    cuerpo: '#d9c8ff',
    brillo: '#8a4dff',
    sombra: '#4a1fb0',
    ojos: '#1f0d4d',
    fondo: '#43219c',
  },
  ambar: {
    cuerpo: '#ffe2a0',
    brillo: '#ffab00',
    sombra: '#b35c00',
    ojos: '#3b2100',
    fondo: '#7d4300',
  },
  grafito: {
    cuerpo: '#eef2f7',
    brillo: '#9fb4cf',
    sombra: '#3a4a63',
    ojos: '#131a26',
    fondo: '#2b3850',
  },
} as const;
export type NombreColor = keyof typeof COLORES;

/** Contorno de una forma como trazo SVG, en un lienzo de 100 × 100. */
export function contorno(forma: NombreForma, radio = 46, pasos = 96): string {
  let d = '';
  for (let i = 0; i < pasos; i++) {
    const t = (i / pasos) * TAU;
    const q = FORMAS[forma].radio(t) * radio;
    d += `${i ? 'L' : 'M'}${(50 + q * Math.cos(t)).toFixed(1)} ${(52 - q * Math.sin(t)).toFixed(1)}`;
  }
  return `${d}Z`;
}
