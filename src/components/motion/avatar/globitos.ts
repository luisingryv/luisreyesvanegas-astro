// Globitos de Mei (Luis, 24 dic 2026): de vez en cuando dice algo corto según la página y, al
// tocarlo, se abre su panel. "No muy seguido" es un límite de Luis: uno de saludo por visita, dos
// por página, cinco por visita y siempre con pausa entre uno y otro. Si la persona cierra uno, ya
// abrió el panel o ya conversó con ella, no vuelve a decir nada en esa visita.
import { yaConverso } from '../../mei/estado';
import { ATAJO, type Acompanante } from './acompanante';
import type { NombreGesto } from './gestos';

const SEGUNDO = 1000;
const TIEMPOS = {
  /** Saludo de la visita, cuando ya entró y está agitando el brazo. */
  saludo: 3.5 * SEGUNDO,
  /** Primer globito al llegar a otra página. */
  alLlegar: 14 * SEGUNDO,
  /** Pausa mínima entre dos globitos, también al cambiar de página. */
  pausa: 45 * SEGUNDO,
  dura: 8 * SEGUNDO,
  /** Si no es buen momento (panel abierto, escribiendo…), vuelve a mirar. */
  reintento: 4 * SEGUNDO,
};
const POR_PAGINA = 2;
const POR_VISITA = 5;
const GESTOS: NombreGesto[] = ['saludando', 'asintiendo', 'sorprendida'];
const GUARDADO = 'mei-globitos';
/** Aire entre el globito y un botón, en px. También cubre que, guardado, mide un poco menos. */
const MARGEN = 12;

interface Visita {
  dichos: number;
  /** Hora del último globito. */
  ultimo: number;
  callada: boolean;
}

function leer(): Visita {
  try {
    const v = JSON.parse(sessionStorage.getItem(GUARDADO) ?? 'null') as Visita | null;
    if (typeof v?.dichos === 'number') return v;
  } catch {
    // Sin almacenamiento (modo privado): la cuenta dura lo que dure la página.
  }
  return { dichos: 0, ultimo: 0, callada: false };
}

export function iniciarGlobitos(mei: Acompanante) {
  const atajo = document.querySelector<HTMLElement>('[data-atajo]');
  const globo = atajo?.querySelector<HTMLElement>('[data-globo]');
  const texto = globo?.querySelector<HTMLElement>('[data-globo-texto]');
  const panel = document.getElementById('panel-mei');
  if (!atajo || !globo || !texto || !panel) return;
  const { saludo, pagina, frases } = JSON.parse(globo.dataset.globo!) as {
    saludo: string;
    pagina: string;
    frases: string[];
  };
  if (frases.length === 0 || yaConverso()) return;

  const visita = leer();
  const guardar = () => {
    try {
      sessionStorage.setItem(GUARDADO, JSON.stringify(visita));
    } catch {
      // Ver leer().
    }
  };
  let enPagina = 0;
  let siguiente = 0;
  let reloj: ReturnType<typeof setTimeout> | undefined;

  const esconder = () => globo.toggleAttribute('data-a-la-vista', false);
  const callar = () => {
    clearTimeout(reloj);
    esconder();
    visita.callada = true;
    guardar();
  };
  const seLee = () => globo.matches(':hover') || globo.contains(document.activeElement);
  const guardarGlobo = () => {
    if (seLee()) reloj = setTimeout(guardarGlobo, 2 * SEGUNDO);
    else {
      esconder();
      programar(TIEMPOS.pausa);
    }
  };
  /** Taparía el título o un botón. Una tarjeta entera no cuenta: solo le toca una esquina. */
  const taparia = () => {
    const g = globo.getBoundingClientRect();
    return [...document.querySelectorAll('main :is(h1, a, button, input, select, textarea)')].some(
      (e) => {
        const r = e.getBoundingClientRect();
        const cuenta = r.width > 0 && (e.tagName === 'H1' || r.height < g.height * 2);
        return (
          cuenta &&
          r.left < g.right &&
          r.right > g.left &&
          r.top < g.bottom + MARGEN &&
          r.bottom > g.top - MARGEN
        );
      },
    );
  };
  const buenMomento = () =>
    document.visibilityState === 'visible' &&
    !panel.matches(':popover-open') &&
    !atajo.hasAttribute('data-guardado') &&
    !document.querySelector('dialog[open]') &&
    !document.activeElement?.matches('input, select, textarea') &&
    // Con la figura en 3D, habla solo cuando está en el atajo.
    (mei.en === null || mei.en === ATAJO);

  const decir = () => {
    const esSaludo = visita.dichos === 0;
    const n = siguiente % frases.length;
    // Se escribe antes de mirar: el tamaño del globito depende de la frase.
    texto.textContent = esSaludo ? saludo : frases[n]!;
    if (!buenMomento() || taparia()) {
      programar(TIEMPOS.reintento);
      return;
    }
    if (!esSaludo) siguiente++;
    texto.dataset.codigo = esSaludo ? 'saludo' : `${pagina}.${n}`;
    globo.toggleAttribute('data-a-la-vista', true);
    mei.hacer(esSaludo ? 'saludando' : GESTOS[visita.dichos % GESTOS.length]!);
    visita.dichos++;
    visita.ultimo = Date.now();
    guardar();
    enPagina++;
    reloj = setTimeout(guardarGlobo, TIEMPOS.dura);
  };
  function programar(espera: number) {
    clearTimeout(reloj);
    const quedan = Math.min(POR_PAGINA - enPagina, POR_VISITA - visita.dichos);
    if (visita.callada || quedan <= 0) return;
    reloj = setTimeout(decir, espera);
  }

  // El chat sigue desde lo que ella dijo: recibe la frase y su código ("consultoria.0").
  texto.addEventListener('click', () => {
    const chat = document.getElementById('mei-chat');
    if (!chat) return;
    chat.dataset.globoTexto = texto.textContent!;
    chat.dataset.globo = texto.dataset.codigo;
  });
  globo.querySelector('[data-globo-cierra]')!.addEventListener('click', callar);
  panel.addEventListener('toggle', (e) => {
    const abierto = (e as ToggleEvent).newState === 'open';
    if (abierto) callar();
    if (mei.en === ATAJO) mei.estado(abierto ? 'escuchando' : null);
  });
  programar(
    visita.dichos === 0
      ? TIEMPOS.saludo
      : Math.max(TIEMPOS.alLlegar, visita.ultimo + TIEMPOS.pausa - Date.now()),
  );
}
