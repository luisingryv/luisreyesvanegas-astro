// Avance de un tramo fijo (Recorrido.astro): de 0, cuando llega arriba, a 1, justo antes de irse.
import { limitar } from './maqueta/maqueta';
import { prefersReducedMotion } from './motion';

export interface Recorrido {
  /** El tramo está fijo en esta pantalla. Si no, el bloque se ve normal. */
  fijo(): boolean;
  /** Lleva la página hasta el avance `k`. */
  irA(k: number): void;
}

/** Llama a `alAvanzar` con cada cambio del avance, o con null si el tramo no se queda fijo. */
export function recorrer(
  seccion: HTMLElement,
  alAvanzar: (k: number | null) => void,
): Recorrido | undefined {
  const caja = seccion.querySelector<HTMLElement>('[data-recorrido]');
  const pantalla = caja?.querySelector<HTMLElement>('[data-fijo]');
  if (!caja || !pantalla) return;
  const total = () => caja.offsetHeight - pantalla.offsetHeight;
  const fijo = () => !prefersReducedMotion() && total() > 50;
  let pendiente = false;
  let ultimo: number | null | undefined;

  const avanzar = () => {
    pendiente = false;
    const k = fijo() ? limitar(-caja.getBoundingClientRect().top / total(), 0, 1) : null;
    if (k === ultimo) return;
    ultimo = k;
    alAvanzar(k);
  };
  const pedir = () => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(avanzar);
  };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  avanzar();

  return {
    fijo,
    irA(k) {
      const arriba = caja.getBoundingClientRect().top + scrollY;
      scrollTo({ top: arriba + total() * k, behavior: 'smooth' });
    },
  };
}

/** Etapa (con decimales) de una maqueta de `n` etapas: la primera y la última duran un poco más. */
export const enEtapas = (k: number, n: number) => limitar(k * (n - 0.5) - 0.15, 0, n - 1);
/** Avance en el que se ve completa la etapa `i`. */
export const deEtapa = (i: number, n: number) => (i + 0.15) / (n - 0.5);
