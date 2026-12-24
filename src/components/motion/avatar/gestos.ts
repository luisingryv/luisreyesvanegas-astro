// Gestos de Mei y de los demás avatares: cada uno dice qué está pasando (24 dic 2026).
import { TAU } from './formas';
import { BRILLO_BASE, type Pose } from './pose';

/** Entra y sale suave: 0 al inicio y al final, 1 en el medio. */
const envolvente = (u: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, u)));
/** Aceleración y frenado suaves (cúbica). */
const suave = (a: number) => (a < 0.5 ? 4 * a * a * a : 1 - Math.pow(-2 * a + 2, 3) / 2);
interface Gesto {
  duracion: number;
  pose: (u: number, base: Pose) => Pose;
}

export const GESTOS = {
  celebrando: {
    // Ojos felices, brazos arriba, piernas abiertas, salto con giro completo.
    duracion: 2.6,
    pose: (u, b) => {
      const a = Math.min(1, u / 0.55);
      const salto = Math.sin(Math.PI * a);
      const e = envolvente(u);
      return {
        ...b,
        y: 0.42 * salto,
        // Se encoge antes de saltar y se estira en el aire (anticipación).
        estiramiento: u < 0.08 ? 1 - 0.8 * u : 1 + 0.08 * salto,
        giro: TAU * suave(a),
        felicidad: 1,
        brillo: BRILLO_BASE + 0.4 * e,
        puntas: [0.1 * e, 0.55 * e, 0.55 * e, 0.25 * e, 0.25 * e],
      };
    },
  },
  saludando: {
    // Agita el brazo derecho con los ojos contentos.
    duracion: 1.8,
    pose: (u, b) => {
      const e = envolvente(u);
      return {
        ...b,
        inclinacion: b.inclinacion - 0.08 * e,
        felicidad: e > 0.3 ? 1 : 0,
        puntas: [b.puntas[0], b.puntas[1], 0.65 * e + 0.3 * Math.sin(TAU * 3 * u) * e, 0, 0],
      };
    },
  },
  sorprendida: {
    // Ojos muy abiertos y un saltito.
    duracion: 1.1,
    pose: (u, b) => {
      const e = envolvente(u);
      const salto = u < 0.4 ? Math.sin((Math.PI * u) / 0.4) : 0;
      return {
        ...b,
        y: b.y + 0.14 * salto,
        tamanoOjos: 1 + 0.35 * e,
        aperturaOjos: 1,
        brillo: BRILLO_BASE + 0.2 * e,
        puntas: [0.15 * e, 0.3 * e, 0.3 * e, 0.12 * e, 0.12 * e],
      };
    },
  },
  asintiendo: {
    // Dice que sí: balanceo arriba y abajo.
    duracion: 1.3,
    pose: (u, b) => {
      const e = envolvente(u);
      const s = Math.sin(TAU * 2 * u) * e;
      return {
        ...b,
        y: b.y - 0.05 * Math.abs(s),
        miradaY: -0.35 * s,
        puntas: [0.12 * s, b.puntas[1], b.puntas[2], b.puntas[3], b.puntas[4]],
      };
    },
  },
  negando: {
    // Dice que no: balanceo a los lados.
    duracion: 1.3,
    pose: (u, b) => {
      const s = Math.sin(TAU * 2 * u) * envolvente(u);
      return { ...b, giro: 0.4 * s, miradaX: 0.6 * s, inclinacion: b.inclinacion + 0.04 * s };
    },
  },
  confundida: {
    // Ladea el cuerpo de un lado a otro y se "rasca" con un brazo.
    duracion: 1.9,
    pose: (u, b) => {
      const e = envolvente(u);
      const s = Math.sin(TAU * u);
      return {
        ...b,
        inclinacion: 0.18 * s * e,
        tamanoOjos: 1 - 0.1 * e,
        miradaX: 0.5 * s,
        miradaY: 0.3 * e,
        puntas: [0.2 * s * e, 0.5 * e + 0.08 * Math.sin(TAU * 4 * u) * e, 0, 0, 0],
      };
    },
  },
  estirandose: {
    // Estira las cinco puntas y cierra los ojos.
    duracion: 2.2,
    pose: (u, b) => {
      const e = envolvente(u);
      return {
        ...b,
        y: b.y + 0.06 * e,
        estiramiento: 1 + 0.12 * e,
        aperturaOjos: Math.min(b.aperturaOjos, 1 - 0.8 * e),
        puntas: [0.3 * e, 0.4 * e, 0.4 * e, 0.3 * e, 0.3 * e],
      };
    },
  },
} as const satisfies Record<string, Gesto>;
export type NombreGesto = keyof typeof GESTOS;

/** Pose con el gesto aplicado; null cuando el gesto terminó. */
export function aplicarGesto(nombre: NombreGesto, segundos: number, base: Pose): Pose | null {
  const u = segundos / GESTOS[nombre].duracion;
  return u >= 1 ? null : GESTOS[nombre].pose(u, base);
}
