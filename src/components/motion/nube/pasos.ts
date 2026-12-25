// "Del boceto a la operación" (24 dic 2026): el avance del desplazamiento dibuja, construye y
// enciende la maqueta. En pantallas bajas o con reducir movimiento se ve terminada.
import { crearPasos, crearPiezas, type Nombres } from './escenas';
import { limitar, Maqueta } from '../maqueta/maqueta';
import { onceNearViewport } from '../motion';
import { deEtapa, enEtapas, recorrer, type Recorrido } from '../recorrido';

export function iniciarPasos(nombres: Nombres) {
  const seccion = document.querySelector<HTMLElement>('[data-pasos]');
  const lienzo = seccion?.querySelector<HTMLCanvasElement>('canvas[data-maqueta]');
  if (!seccion || !lienzo) return;
  const pasos = [...seccion.querySelectorAll<HTMLElement>('.pasos-lista > li')];
  let recorrido: Recorrido | undefined;

  onceNearViewport(seccion, () => {
    const maqueta = new Maqueta(lienzo, crearPiezas(nombres), [crearPasos()], {
      ancho: innerWidth < 1024 ? 16.2 : 17.5,
      alto: 11.6,
      piso: 0.52,
      rapidez: 9,
    });
    recorrido = recorrer(seccion, (k) => {
      const t = enEtapas(k ?? 1, pasos.length);
      if (Math.abs(t - maqueta.t) > 0.001) maqueta.poner(0, t);
      pasos.forEach((li, i) => {
        li.toggleAttribute('data-actual', k === null || Math.round(t) === i);
        li.style.setProperty('--k', String(limitar(t - i + 1, i ? 0 : 1, 1)));
      });
    });
  });
  pasos.forEach((li, i) =>
    li.querySelector('button')!.addEventListener('click', () => {
      if (recorrido?.fijo()) recorrido.irA(deEtapa(i, pasos.length));
    }),
  );
}
