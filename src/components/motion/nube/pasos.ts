// "Del boceto a la operación" (24 dic 2026): el avance del desplazamiento dibuja, construye y
// enciende la maqueta. En pantallas bajas o con reducir movimiento se ve terminada.
import { crearPasos, crearPiezas, type Nombres } from './escenas';
import { limitar, Maqueta } from '../maqueta/maqueta';
import { onceNearViewport, prefersReducedMotion } from '../motion';

export function iniciarPasos(nombres: Nombres) {
  const seccion = document.querySelector<HTMLElement>('[data-pasos]');
  const fijo = seccion?.querySelector<HTMLElement>('[data-fijo]');
  const lienzo = seccion?.querySelector<HTMLCanvasElement>('canvas[data-maqueta]');
  if (!seccion || !fijo || !lienzo) return;
  const pasos = [...seccion.querySelectorAll<HTMLElement>('.pasos-lista > li')];
  const recorrido = () => seccion.offsetHeight - fijo.offsetHeight;

  onceNearViewport(seccion, () => {
    const maqueta = new Maqueta(lienzo, crearPiezas(nombres), [crearPasos()], {
      ancho: innerWidth < 1024 ? 16.2 : 17.5,
      alto: 11.6,
      piso: 0.52,
      rapidez: 9,
    });
    let pendiente = false;
    const avanzar = () => {
      pendiente = false;
      const total = recorrido();
      const quieta = prefersReducedMotion() || total < 50;
      const k = quieta ? 1 : limitar(-seccion.getBoundingClientRect().top / total, 0, 1);
      const t = limitar(k * 3.5 - 0.15, 0, 3);
      if (Math.abs(t - maqueta.t) > 0.001) maqueta.poner(0, t);
      pasos.forEach((li, i) => {
        li.toggleAttribute('data-actual', quieta || Math.round(t) === i);
        li.style.setProperty('--k', String(limitar(t - i + 1, i ? 0 : 1, 1)));
      });
    };
    const pedir = () => {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(avanzar);
    };
    addEventListener('scroll', pedir, { passive: true });
    addEventListener('resize', pedir);
    avanzar();
  });
  pasos.forEach((li, i) =>
    li.querySelector('button')!.addEventListener('click', () => {
      const total = recorrido();
      if (total < 50) return;
      const arriba = seccion.getBoundingClientRect().top + scrollY;
      scrollTo({ top: arriba + (total * (i + 0.15)) / 3.5, behavior: 'smooth' });
    }),
  );
}
