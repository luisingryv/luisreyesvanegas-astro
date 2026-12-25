// "Así trabaja con tu equipo" (24 dic 2026): el desplazamiento recorre la conversación paso a paso
// y la sección no se va hasta terminar. En pantallas bajas, donde no se queda fija, corre sola la
// primera vez que el avatar llega y se detiene en el permiso. Siempre decide la persona.
import type { Acompanante } from '../avatar/acompanante';
import { prefersReducedMotion } from '../motion';
import { recorrer } from '../recorrido';

interface Caso {
  area: string;
  pregunta: string;
  documentos: string[];
  respuesta: string;
  fuente: number;
  permiso: string;
  hecho: string;
}
interface Datos {
  casos: Caso[];
  fuente: string;
  pendiente: string;
  autorizado: string;
  noAutorizado: string;
}

const ESTADOS = ['escuchando', 'pensando', 'hablando', 'escuchando', null] as const;
const PERMISO = 3;
const REGISTRA = 4;

export function iniciarRonda(mei: Acompanante) {
  const seccion = document.querySelector<HTMLElement>('[data-ronda]');
  if (!seccion) return;
  const datos = JSON.parse(seccion.dataset.ronda!) as Datos;
  const $ = <T extends HTMLElement>(q: string) => seccion.querySelector<T>(q)!;
  const lista = $('.ronda');
  const filas = [...lista.children] as HTMLElement[];
  const areas = [...seccion.querySelectorAll<HTMLButtonElement>('button[data-caso]')];
  const documentos = $('[data-documentos]');
  const permiso = $('[data-permiso]');
  const registro = $('[data-registro]');
  const si = $<HTMLButtonElement>('[data-si]');
  const no = $<HTMLButtonElement>('[data-no]');
  const ms = (n: number) => new Promise((r) => setTimeout(r, n));
  /** Cambia en cada corrida: la anterior se detiene. */
  let turno = 0;
  let corrio = false;
  let actual = 0;
  /** Paso que se ve cuando el desplazamiento lleva la conversación. */
  let visto = -1;

  const activar = (activos: boolean) => {
    si.disabled = !activos;
    no.disabled = !activos;
  };
  const poner = (i: number) => {
    actual = i;
    const caso = datos.casos[i]!;
    areas.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    $('[data-pregunta]').textContent = caso.pregunta;
    documentos.replaceChildren(
      ...caso.documentos.map((texto) =>
        Object.assign(document.createElement('li'), { textContent: texto }),
      ),
    );
    $('[data-respuesta]').textContent = caso.respuesta;
    $('[data-fuente]').textContent = `${datos.fuente} ${caso.documentos[caso.fuente]}`;
    $('[data-pide]').textContent = caso.permiso;
    registro.textContent = datos.pendiente;
    activar(true);
  };
  /** Marca el paso `n`: los que faltan quedan atenuados. */
  const paso = (n: number) =>
    filas.forEach((fila, j) => {
      fila.toggleAttribute('data-ahora', j === n);
      fila.toggleAttribute('data-falta', j > n);
    });

  const correr = async (i: number) => {
    const este = ++turno;
    const sigue = () => este === turno;
    const actua = (estado: Parameters<Acompanante['estado']>[0]) =>
      mei.en === 'trabaja' && mei.estado(estado);
    corrio = true;
    poner(i);
    permiso.removeAttribute('data-late');
    if (prefersReducedMotion()) return;
    activar(false);
    paso(-1);
    await ms(250);
    if (!sigue()) return;
    paso(0);
    actua('escuchando');
    await ms(1500);
    if (!sigue()) return;
    paso(1);
    actua('pensando');
    for (const documento of documentos.children) {
      documento.setAttribute('data-lee', '');
      await ms(620);
      if (!sigue()) return;
      documento.removeAttribute('data-lee');
    }
    paso(2);
    actua('hablando');
    await ms(2100);
    if (!sigue()) return;
    paso(3);
    actua('escuchando');
    activar(true);
    permiso.setAttribute('data-late', '');
  };

  /** Con el tramo fijo, el avance `k` dice en qué paso va y qué documento lee. */
  const recorrido = recorrer(seccion, (k) => {
    if (k === null) {
      if (visto < 0) return;
      visto = -1;
      filas.forEach((fila) => {
        fila.removeAttribute('data-ahora');
        fila.removeAttribute('data-falta');
      });
      return;
    }
    const avance = Math.min(k * filas.length, filas.length - 0.001);
    const n = Math.floor(avance);
    lista.style.setProperty('--avance', String(k));
    const lee = n === 1 ? Math.floor((avance - 1) * documentos.children.length) : -1;
    [...documentos.children].forEach((d, i) => d.toggleAttribute('data-lee', i === lee));
    if (n === visto) return;
    visto = n;
    paso(n);
    permiso.toggleAttribute('data-late', n === PERMISO);
    if (mei.en === 'trabaja') mei.estado(ESTADOS[n]!);
  });
  const irAlPaso = (n: number) => recorrido!.irA((n + 0.4) / filas.length);

  const decidir = (autoriza: boolean) => {
    turno++;
    if (!recorrido?.fijo()) paso(REGISTRA);
    else if (visto < REGISTRA) irAlPaso(REGISTRA);
    permiso.removeAttribute('data-late');
    const hora = new Date().toLocaleTimeString(document.documentElement.lang, {
      hour: 'numeric',
      minute: '2-digit',
    });
    const texto = autoriza
      ? `${datos.casos[actual]!.hecho} ${datos.autorizado}`
      : datos.noAutorizado;
    registro.replaceChildren(
      Object.assign(document.createElement('b'), { textContent: hora }),
      ` ${texto}`,
    );
    if (mei.en !== 'trabaja') return;
    mei.estado(null);
    mei.hacer(autoriza ? 'celebrando' : 'asintiendo');
  };

  areas.forEach((b, i) =>
    b.addEventListener('click', () => {
      if (!recorrido?.fijo()) {
        void correr(i);
        return;
      }
      // Otra área, otra conversación: empieza de nuevo.
      poner(i);
      if (visto > 0) irAlPaso(0);
    }),
  );
  // Con el teclado se llega a los botones antes de que toque su paso: la página va hasta él.
  permiso.addEventListener('focusin', () => {
    if (recorrido?.fijo() && visto < PERMISO) irAlPaso(PERMISO);
  });
  si.addEventListener('click', () => decidir(true));
  no.addEventListener('click', () => decidir(false));

  return {
    /** El avatar llegó: sigue el paso que se ve o, si la sección no se queda fija, corre sola. */
    llegar() {
      if (recorrido?.fijo()) {
        mei.estado(ESTADOS[Math.max(visto, 0)]!);
        return;
      }
      if (!corrio) setTimeout(() => mei.en === 'trabaja' && !corrio && void correr(0), 700);
    },
  };
}
