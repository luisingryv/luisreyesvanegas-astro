// Pose de Mei y de los demás avatares en cada instante: qué hace con el cuerpo, los ojos y las
// cinco puntas. Es el mismo movimiento de Mei en el Mac de Luis (portado el 24 dic 2026), con los
// estados que usa el sitio. Lógica pura, sin dibujo.
import { TAU } from './formas';

/** Cuánto se dobla cada punta: arriba, brazos y piernas. */
export type Puntas = readonly [number, number, number, number, number];

export interface Pose {
  y: number;
  inclinacion: number;
  giro: number;
  estiramiento: number;
  aperturaOjos: number;
  tamanoOjos: number;
  /** Por encima de 0.5, los ojos sonríen. */
  felicidad: number;
  miradaX: number;
  miradaY: number;
  brillo: number;
  puntas: Puntas;
}

export type EstadoAvatar = 'reposo' | 'atenta' | 'escuchando' | 'pensando' | 'hablando';

const PUNTAS_QUIETAS: Puntas = [0, 0, 0, 0, 0];
export const BRILLO_BASE = 0.12;

/** Parpadeo cada ~4,3 s; cada tercer ciclo es doble. De 0 a 1 (1, abierto). */
function apertura(t: number): number {
  const periodo = 4.3;
  const fase = t % periodo;
  const cerrar = (inicio: number) => {
    const d = fase - inicio;
    return d < 0 || d > 0.16 ? 1 : Math.abs(d - 0.08) / 0.08;
  };
  const primero = cerrar(0);
  return Math.floor(t / periodo) % 3 === 2 ? Math.min(primero, cerrar(0.28)) : primero;
}

interface OpcionesPose {
  reducirMovimiento: boolean;
  /** Hacia dónde mira, de -1 a 1 en cada eje. */
  mirada?: { x: number; y: number };
}

export function calcularPose(estado: EstadoAvatar, t: number, o: OpcionesPose): Pose {
  const quieta: Pose = {
    y: 0,
    inclinacion: 0,
    giro: 0,
    estiramiento: 1,
    aperturaOjos: apertura(t),
    tamanoOjos: 1,
    felicidad: 0,
    miradaX: 0,
    miradaY: 0,
    brillo: BRILLO_BASE,
    puntas: PUNTAS_QUIETAS,
  };
  // Con "reducir movimiento" queda quieta y solo parpadea.
  if (o.reducirMovimiento) return quieta;

  const ojos = quieta.aperturaOjos;
  const flotar = Math.sin((TAU * t) / 3.2);
  // Las puntas "respiran" despacio y desfasadas, como algo blando.
  const respirar = (fase: number, amplitud: number, periodo = 3.6) =>
    amplitud * Math.sin((TAU * t) / periodo + fase);
  const mx = o.mirada?.x ?? 0;
  const my = o.mirada?.y ?? 0;

  switch (estado) {
    case 'reposo':
      return {
        ...quieta,
        y: 0.06 * flotar,
        inclinacion: 0.04 * Math.sin((TAU * t) / 5),
        estiramiento: 1 + 0.015 * flotar,
        puntas: [
          respirar(0, 0.05),
          respirar(1.2, 0.09),
          respirar(2.4, 0.09),
          respirar(0.6, 0.05),
          respirar(1.8, 0.05),
        ],
      };
    case 'atenta':
      return {
        ...quieta,
        y: 0.03 * flotar,
        inclinacion: -0.08 * mx,
        giro: 0.25 * mx,
        miradaX: mx,
        miradaY: my,
        puntas: [0.04 * mx, 0.12 + respirar(1.2, 0.04), 0.12 + respirar(2.4, 0.04), 0, 0],
      };
    case 'escuchando':
      // Se echa un poco atrás, abre los ojos, sube los brazos y el brillo late.
      return {
        ...quieta,
        y: 0.03 * flotar,
        inclinacion: -0.07,
        tamanoOjos: 1.14,
        miradaX: mx,
        miradaY: 0.2 + 0.5 * my,
        brillo: BRILLO_BASE + 0.1 + 0.08 * Math.sin(TAU * t * 0.5),
        puntas: [-0.06, 0.18 + respirar(1, 0.03), 0.18 + respirar(2, 0.03), 0, 0],
      };
    case 'pensando':
      return {
        ...quieta,
        y: 0.04 * flotar,
        inclinacion: 0.13 + 0.05 * Math.sin((TAU * t) / 2.4),
        giro: -0.2,
        miradaX: 0.55,
        miradaY: 0.6,
        brillo: BRILLO_BASE + 0.12 * (0.5 + 0.5 * Math.sin(TAU * t * 0.8)),
        // Punta de arriba doblada y un brazo levantado, como "mmm…".
        puntas: [-0.18, respirar(1.2, 0.05), 0.45, 0, 0],
      };
    case 'hablando': {
      // Sin boca: habla con el cuerpo, los ojos y un pulso de brillo.
      const pulso = 0.5 + 0.5 * Math.sin(TAU * t * 1.16) * Math.sin(TAU * t * 0.46 + 1);
      const ritmo = 0.5 + 0.5 * Math.sin(TAU * t * 3);
      return {
        ...quieta,
        y: 0.03 * flotar + 0.02 * ritmo,
        estiramiento: 1 + 0.03 * ritmo,
        tamanoOjos: 1.05,
        aperturaOjos: Math.min(ojos, 0.8 + 0.2 * ritmo),
        brillo: BRILLO_BASE + 0.18 * pulso + 0.12 * ritmo,
        puntas: [
          0.05 * ritmo,
          0.08 + 0.14 * Math.sin(TAU * t * 1.2),
          0.08 + 0.14 * Math.sin(TAU * t * 1.2 + 2),
          0,
          0,
        ],
      };
    }
  }
}

// ─── Suavizado ──────────────────────────────────────────────
// En cada cuadro el avatar se acerca a la pose objetivo en vez de saltar a ella.

/** Tiempo característico (s) de cada parte: cuanto más chico, más rápido llega. */
const TIEMPOS = { cuerpo: 0.16, mirada: 0.12, ojos: 0.025, brillo: 0.2, puntas: 0.14 };

export function siguientePose(
  actual: Pose | null,
  objetivo: Pose,
  dt: number,
  reducirMovimiento: boolean,
): Pose {
  if (!actual || reducirMovimiento) return objetivo;
  const acercar = (a: number, b: number, tau: number) => a + (b - a) * (1 - Math.exp(-dt / tau));
  const de = (clave: Exclude<keyof Pose, 'puntas'>, tau: number) =>
    acercar(actual[clave], objetivo[clave], tau);
  const punta = (i: 0 | 1 | 2 | 3 | 4) =>
    acercar(actual.puntas[i], objetivo.puntas[i], TIEMPOS.puntas);
  return {
    y: de('y', TIEMPOS.cuerpo),
    inclinacion: de('inclinacion', TIEMPOS.cuerpo),
    giro: de('giro', TIEMPOS.cuerpo),
    estiramiento: de('estiramiento', TIEMPOS.cuerpo),
    aperturaOjos: de('aperturaOjos', TIEMPOS.ojos),
    tamanoOjos: de('tamanoOjos', TIEMPOS.mirada),
    felicidad: de('felicidad', TIEMPOS.mirada),
    miradaX: de('miradaX', TIEMPOS.mirada),
    miradaY: de('miradaY', TIEMPOS.mirada),
    brillo: de('brillo', TIEMPOS.brillo),
    puntas: [punta(0), punta(1), punta(2), punta(3), punta(4)],
  };
}
