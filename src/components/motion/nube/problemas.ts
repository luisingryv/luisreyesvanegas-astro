// Hero de Nube (24 dic 2026): pestañas de problemas, maqueta de antes y después y control para
// recorrerla. La primera se cuenta sola al verse; las demás, al elegirlas.
import { crearPiezas, crearProblema, type EscenaNube, type Nombres } from './escenas';
import { traer } from '../../formularios/contacto';
import { Maqueta } from '../maqueta/maqueta';
import { formatoDeLaPagina, prefersReducedMotion } from '../motion';

interface Problema {
  escena: EscenaNube;
  etiqueta: string;
  descripcion: string;
  rotulos: Record<string, string>;
}

/** "Optimizar costos" → "optimizar costos", sin tocar las siglas ("AWS programs"). */
const enFrase = (texto: string) =>
  /^\p{Lu}\p{Lu}/u.test(texto) ? texto : texto.charAt(0).toLowerCase() + texto.slice(1);

export function iniciarProblemas(nombres: Nombres) {
  const seccion = document.querySelector<HTMLElement>('[data-problemas]');
  const lienzo = seccion?.querySelector<HTMLCanvasElement>('canvas[data-maqueta]');
  if (!seccion || !lienzo) return;
  const problemas = JSON.parse(seccion.dataset.problemas!) as Problema[];
  const lista = seccion.querySelector<HTMLElement>('[data-lista]')!;
  const marca = seccion.querySelector<HTMLElement>('[data-marca]')!;
  const corte = seccion.querySelector<HTMLInputElement>('[data-corte]')!;
  const extremos = [...seccion.querySelectorAll<HTMLButtonElement>('[data-extremo]')];
  const pestanas = [...lista.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const fichas = [...seccion.querySelectorAll<HTMLElement>('.ficha')];
  const numeros = formatoDeLaPagina();
  let actual = 0;
  let visto = false;

  const pintarCorte = (t: number) => {
    corte.value = String(Math.round(t * 1000));
    corte.style.setProperty('--v', `${t * 100}%`);
    const [antes, despues] = extremos.map((b) => b.textContent!.trim());
    extremos.forEach((b, i) => b.toggleAttribute('data-aqui', t >= 0.5 === (i === 1)));
    corte.setAttribute(
      'aria-valuetext',
      t < 0.1 ? antes! : t > 0.9 ? despues! : `${Math.round(t * 100)} %`,
    );
  };
  const maqueta = new Maqueta(
    lienzo,
    crearPiezas(nombres),
    problemas.map((p) => crearProblema(p.escena, p.rotulos, (n) => numeros.format(n))),
    {
      ancho: 21.5,
      alto: 14.6,
      piso: 0.5,
      alMover: pintarCorte,
      alVer: (m) => {
        if (visto) return;
        visto = true;
        m.reproducir(1, 1100, 2000);
      },
    },
  );

  const marcar = () => {
    const { offsetWidth: w, offsetHeight: h, offsetLeft: x, offsetTop: y } = pestanas[actual]!;
    marca.style.width = `${w}px`;
    marca.style.height = `${h}px`;
    marca.style.transform = `translate(${x}px, ${y}px)`;
  };
  const llevar = () => {
    const { etiqueta } = problemas[actual]!;
    traer({ tema: enFrase(etiqueta), trae: etiqueta });
  };
  const elegir = (i: number, enfocar = false) => {
    llevarA(i, enfocar);
    llevar();
  };
  const llevarA = (i: number, enfocar: boolean) => {
    visto = true;
    maqueta.parar();
    if (enfocar) pestanas[i]!.focus({ preventScroll: true });
    if (i === actual) {
      // Otra vez la misma: se vuelve a contar.
      maqueta.poner(i, 0);
      pintarCorte(0);
      maqueta.reproducir(1, 700, 1800);
      return;
    }
    actual = i;
    const pestana = pestanas[i]!;
    pestanas.forEach((b, j) => {
      b.setAttribute('aria-selected', String(j === i));
      b.tabIndex = j === i ? 0 : -1;
    });
    fichas.forEach((f, j) => f.toggleAttribute('data-oculta', j !== i));
    if (lista.scrollWidth > lista.clientWidth) {
      lista.scrollTo({
        left: pestana.offsetLeft - parseFloat(getComputedStyle(lista).paddingLeft),
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    }
    marcar();
    lienzo.setAttribute('aria-label', problemas[i]!.descripcion);
    maqueta.poner(i, 0);
    pintarCorte(0);
    maqueta.reproducir(1, 850, 1800);
  };

  pestanas.forEach((pestana, i) => pestana.addEventListener('click', () => elegir(i)));
  lista.addEventListener('keydown', (e) => {
    const n = pestanas.length;
    const destino = {
      ArrowDown: (actual + 1) % n,
      ArrowRight: (actual + 1) % n,
      ArrowUp: (actual - 1 + n) % n,
      ArrowLeft: (actual - 1 + n) % n,
      Home: 0,
      End: n - 1,
    }[e.key];
    if (destino === undefined) return;
    e.preventDefault();
    elegir(destino, true);
  });
  corte.addEventListener('input', () => {
    visto = true;
    maqueta.parar();
    const t = Number(corte.value) / 1000;
    maqueta.poner(actual, t);
    pintarCorte(t);
  });
  extremos.forEach((b, i) =>
    b.addEventListener('click', () => {
      visto = true;
      maqueta.reproducir(i, 0, 1200);
    }),
  );
  // "Hablemos de esto" lleva el problema al mensaje, aunque sea el que ya estaba.
  seccion.addEventListener('click', (e) => {
    if ((e.target as Element).closest('[data-tema]')) llevar();
  });

  pintarCorte(0);
  new ResizeObserver(marcar).observe(lista);
  void document.fonts.ready.then(marcar);
}
