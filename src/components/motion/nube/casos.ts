// Casos de Nube (24 dic 2026): al abrir uno, su maqueta crece a pantalla completa y se recorre en
// cuatro tomas. La dirección cambia a #caso-<id>, para compartirlo y para que "atrás" lo cierre.
import { crearCaso, crearPiezas, type Nombres } from './escenas';
import { Maqueta, type Escena } from '../maqueta/maqueta';
import { formatoDeLaPagina, onceNearViewport, prefersReducedMotion } from '../motion';

/** Cambia la página con una transición del navegador, si la tiene. */
async function cambiar(fn: () => void) {
  if (!document.startViewTransition || prefersReducedMotion()) {
    fn();
    return;
  }
  const transicion = document.startViewTransition(fn);
  transicion.ready.catch(() => {});
  await transicion.finished.catch(() => {});
}

const ANCLA = '#caso-';
const TOMA_FINAL = 3;

function iniciarCaso(tarjeta: HTMLElement, escena: Escena, nombres: Nombres) {
  const id = tarjeta.dataset.caso!;
  const mini = tarjeta.querySelector<HTMLCanvasElement>(':scope > .maqueta canvas')!;
  const boton = tarjeta.querySelector<HTMLAnchorElement>('[data-abre-caso]')!;
  const detalle = tarjeta.querySelector<HTMLDialogElement>('[data-detalle]')!;
  const lienzo = detalle.querySelector<HTMLCanvasElement>('canvas[data-maqueta]')!;
  const curiosidad = detalle.querySelector<HTMLElement>('[data-curiosidad]');
  const tomas = [...detalle.querySelectorAll<HTMLElement>('[data-tomas] > li')];
  const piezas = crearPiezas(nombres);
  let grande: Maqueta | undefined;
  let toma = 0;

  onceNearViewport(mini, () => {
    const ancha = id === 'glasslake';
    new Maqueta(mini, piezas, [{ ...escena, rotulos: [] }], {
      ancho: ancha ? 23 : 22,
      alto: 13.6,
      piso: ancha ? 0.5 : 0.48,
    }).poner(0, TOMA_FINAL, true);
  });

  const irA = (n: number, ya = false) => {
    toma = n;
    tomas.forEach((li, i) => {
      li.toggleAttribute('data-actual', i === n);
      li.querySelector('button')!.setAttribute('aria-expanded', String(i === n));
    });
    // La comparación acompaña al hallazgo.
    curiosidad?.toggleAttribute('data-oculta', n !== 1);
    if (ya) grande!.poner(0, n, true);
    else grande!.reproducir(n, 0, 1100 + 350 * Math.abs(n - grande!.t));
  };
  tomas.forEach((li, i) => li.addEventListener('click', () => irA(i)));

  const abrir = async () => {
    mini.style.viewTransitionName = 'maqueta';
    await cambiar(() => {
      mini.style.viewTransitionName = '';
      detalle.showModal();
      lienzo.style.viewTransitionName = 'maqueta';
      grande ??= new Maqueta(lienzo, piezas, [escena], { ancho: 21.8, alto: 15.4, piso: 0.5 });
      grande.parar();
      grande.medir();
      irA(0, true);
      detalle.scrollTop = 0;
      detalle.querySelector('h2')!.focus({ preventScroll: true });
    });
    if (detalle.open && toma === 0) {
      setTimeout(() => detalle.open && toma === 0 && irA(1), 1400);
    }
  };
  const cerrar = async () => {
    await cambiar(() => {
      detalle.close();
      lienzo.style.viewTransitionName = '';
      mini.style.viewTransitionName = 'maqueta';
      boton.focus({ preventScroll: true });
    });
    mini.style.viewTransitionName = '';
  };

  /** Deja el detalle como dice la dirección de la página. */
  const seguir = () => {
    const debe = location.hash === ANCLA + id;
    if (debe && !detalle.open) void abrir();
    if (!debe && detalle.open) void cerrar();
  };
  let propio = false;
  const volver = () => {
    if (propio) {
      propio = false;
      history.back();
      return;
    }
    history.replaceState(null, '', '#casos');
    seguir();
  };
  boton.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    propio = true;
    history.pushState(null, '', ANCLA + id);
    seguir();
  });
  detalle.querySelector('[data-cerrar]')!.addEventListener('click', volver);
  detalle.addEventListener('cancel', (e) => {
    e.preventDefault();
    volver();
  });
  addEventListener('popstate', seguir);
  seguir();
}

export function iniciarCasos(nombres: Nombres) {
  const numeros = formatoDeLaPagina();
  for (const tarjeta of document.querySelectorAll<HTMLElement>('[data-caso]')) {
    const rotulos = JSON.parse(tarjeta.dataset.rotulos!) as Record<string, string>;
    const escena = crearCaso(tarjeta.dataset.caso!, rotulos, nombres, (n) => numeros.format(n));
    if (escena) iniciarCaso(tarjeta, escena, nombres);
  }
}
