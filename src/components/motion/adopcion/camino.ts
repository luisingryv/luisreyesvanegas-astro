// "Empezamos por las personas" (24 dic 2026): una sala en la maqueta. Taller, prueba con un equipo,
// conectado a los sistemas y más avatares. Avanza con el desplazamiento; en pantallas bajas, donde la
// sección no se queda fija, avanza sola la primera vez que se ve.
import type { Aspecto } from '../avatar/acompanante';
import { COLORES, contorno, type NombreColor, type NombreForma } from '../avatar/formas';
import { Maqueta, type Colocada, type Escena, type Linea, type Pieza } from '../maqueta/maqueta';
import { prefersReducedMotion } from '../motion';
import { deEtapa, enEtapas, recorrer } from '../recorrido';

interface Datos {
  rotulos: string[];
  piezas: Record<'tablero' | 'guia' | 'avatar' | 'otroAvatar' | 'equipo' | 'sistema', string>;
}

/** El mismo dibujo de DibujoAvatar.astro, para los rótulos de la maqueta. */
function dibujo(forma: NombreForma, color: NombreColor): string {
  const c = COLORES[color];
  const ojo = (x: number) =>
    `<ellipse cx="${x}" cy="49.4" rx="3.4" ry="6" fill="${c.ojos}"></ellipse>`;
  return (
    `<svg viewBox="0 0 100 100"><path d="${contorno(forma)}" fill="${c.cuerpo}"></path>` +
    `<ellipse cx="50" cy="50" rx="17" ry="14" fill="white"></ellipse>${ojo(43.8)}${ojo(56.2)}</svg>`
  );
}

const PERSONAS = 12;
const SISTEMAS = [
  [-4.2, -3],
  [-1.4, -3.4],
  [1.4, -3.4],
  [4.2, -3],
] as const;

function crearPiezas(nombres: Datos['piezas']): Record<string, Pieza> {
  const disco = { w: 2.1, d: 2.1, h: 0.4, r: 1.05, c: 'celeste' } as const;
  const piezas: Record<string, Pieza> = {
    sala: { tipo: 'placa', w: 12, d: 9.4, h: 0.26, r: 1.2, c: 'hondo' },
    tablero: { w: 5.6, d: 0.3, h: 2.5, r: 0.12, c: 'medio', nombre: nombres.tablero },
    guia: { w: 0.72, d: 0.72, h: 1.15, r: 0.36, c: 'celeste', nombre: nombres.guia },
    avatar: { ...disco, nombre: nombres.avatar },
    avatar2: { ...disco, nombre: nombres.otroAvatar },
  };
  for (let i = 0; i < PERSONAS; i++) {
    piezas[`p${i}`] = {
      w: 0.62,
      d: 0.62,
      h: 0.85,
      r: 0.31,
      c: 'blanco',
      nombre: nombres.equipo,
    };
  }
  SISTEMAS.forEach((_, i) => {
    piezas[`s${i}`] = {
      tipo: i % 2 ? 'datos' : 'servidor',
      w: 1.35,
      d: 1.35,
      h: 1.4,
      r: 0.3,
      nombre: nombres.sistema,
    };
  });
  return piezas;
}

function crearEscena(rotulos: string[], figuras: [() => string, () => string]): Escena {
  const gente = (lugar: (i: number) => [number, number]) =>
    Object.fromEntries(
      Array.from({ length: PERSONAS }, (_, i): [string, Colocada] => {
        const [x, y] = lugar(i);
        return [`p${i}`, { x, y, ret: i * 0.025 }];
      }),
    );
  const enAula = (i: number): [number, number] => [
    -3.3 + (i % 4) * 2.2,
    0.1 + Math.floor(i / 4) * 1.6,
  ];
  const enPrueba = (i: number): [number, number] =>
    i < 4 ? [-2.3 + i * 1.54, 1.5] : [-4.4 + (i - 4) * 1.26, 3.7];
  const alBorde = (i: number): [number, number] => [-3.85 + (i % 6) * 1.54, i < 6 ? 3.4 : 2.3];
  const sistemas = Object.fromEntries(
    SISTEMAS.map(([x, y], i): [string, Colocada] => [`s${i}`, { x, y, ret: i * 0.06 }]),
  );
  const conecta = (i: number, eje: 'x' | 'y' = 'x', de = 'avatar'): Linea => ({
    de,
    a: `s${i}`,
    n: 1,
    v: 1.2,
    eje,
  });
  // Cada rótulo se ve en su etapa.
  const cuando: [number, number][] = [
    [0, 0.4],
    [0.7, 1.4],
    [1.7, 2.4],
    [2.7, 3.1],
  ];
  return {
    camara: [0, 0.2, 1],
    cuadros: [
      {
        piezas: {
          sala: {},
          tablero: { x: 0, y: -3.2 },
          guia: { x: 3.7, y: -2.5 },
          ...gente(enAula),
        },
      },
      {
        piezas: {
          sala: {},
          avatar: { x: 0, y: -0.9 },
          s1: { x: -1.4, y: -3.4 },
          ...gente(enPrueba),
        },
        lineas: { a: { de: [0, 1.5], a: 'avatar', n: 1, v: 1.2 }, b: conecta(1, 'y') },
      },
      {
        piezas: { sala: {}, avatar: { x: 0, y: -0.2 }, ...sistemas, ...gente(alBorde) },
        lineas: {
          a: { de: [0, 2.3], a: 'avatar', n: 2, v: 1.4 },
          s0: conecta(0),
          s1: conecta(1, 'y'),
          s2: conecta(2, 'y'),
          s3: conecta(3),
        },
      },
      {
        piezas: {
          sala: {},
          avatar: { x: -2.6, y: -0.2 },
          avatar2: { x: 2.6, y: -0.2 },
          ...sistemas,
          ...gente(alBorde),
        },
        lineas: {
          a: { de: [-2.6, 2.3], a: 'avatar', n: 2, v: 1.4 },
          b: { de: [2.6, 2.3], a: 'avatar2', n: 2, v: 1.4 },
          c: { de: 'avatar', a: 'avatar2', n: 1, v: 1.2 },
          s0: conecta(0),
          s1: conecta(1),
          s2: conecta(2, 'x', 'avatar2'),
          s3: conecta(3, 'x', 'avatar2'),
        },
      },
    ],
    rotulos: [
      { en: 'avatar', dibujo: figuras[0], tamano: 3.3 },
      { en: 'avatar2', dibujo: figuras[1], tamano: 3.3 },
      ...rotulos.map((texto, i) => ({
        en: 'sala',
        texto,
        lado: 'bajo' as const,
        t: cuando[i],
      })),
    ],
  };
}

const FORMAS = ['nube', 'gota', 'flor', 'orejas', 'bloque'] as const satisfies NombreForma[];
const TINTAS = Object.keys(COLORES) as NombreColor[];

export function iniciarCamino() {
  const seccion = document.querySelector<HTMLElement>('[data-camino]');
  const lienzo = seccion?.querySelector<HTMLCanvasElement>('canvas[data-maqueta]');
  if (!seccion || !lienzo) return;
  const datos = JSON.parse(seccion.dataset.camino!) as Datos;
  const etapas = [...seccion.querySelectorAll<HTMLElement>('[data-etapas] > li')];
  // El avatar que armó la persona y un compañero distinto.
  let suyo = dibujo('nube', 'verde');
  let otro = dibujo('flor', 'violeta');
  let visto = false;
  let reloj: ReturnType<typeof setTimeout> | undefined;

  const marcar = (n: number) =>
    etapas.forEach((li, i) => {
      li.toggleAttribute('data-actual', i === n);
      li.toggleAttribute('data-hecha', i <= n);
    });
  const ir = (n: number) => {
    marcar(n);
    maqueta.reproducir(n, 0, 1000 + 250 * Math.abs(n - maqueta.t));
  };
  const avanzar = (n: number) => {
    reloj = setTimeout(() => {
      ir(n);
      if (n < etapas.length - 1) avanzar(n + 1);
    }, 2600);
  };
  const maqueta = new Maqueta(
    lienzo,
    crearPiezas(datos.piezas),
    [crearEscena(datos.rotulos, [() => suyo, () => otro])],
    {
      ancho: 17.4,
      alto: 11.6,
      piso: 0.5,
      rapidez: 8,
      alVer: () => {
        if (visto || recorrido?.fijo()) return;
        visto = true;
        if (!prefersReducedMotion()) avanzar(1);
      },
    },
  );
  const recorrido = recorrer(seccion, (k) => {
    if (k === null) return;
    clearTimeout(reloj);
    maqueta.parar();
    const t = enEtapas(k, etapas.length);
    maqueta.poner(0, t);
    marcar(Math.round(t));
  });
  etapas.forEach((li, i) =>
    li.querySelector('button')!.addEventListener('click', () => {
      if (recorrido?.fijo()) {
        recorrido.irA(deEtapa(i, etapas.length));
        return;
      }
      clearTimeout(reloj);
      visto = true;
      ir(i);
    }),
  );

  return {
    vestir({ forma, color }: Aspecto) {
      const i = FORMAS.indexOf(forma as (typeof FORMAS)[number]);
      const k = TINTAS.indexOf(color);
      suyo = dibujo(forma, color);
      otro = dibujo(FORMAS[(i + 2) % FORMAS.length]!, TINTAS[(k + 2) % TINTAS.length]!);
    },
  };
}
