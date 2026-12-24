// "Así trabaja con tu equipo" (24 dic 2026): corre la conversación paso a paso la primera vez que
// el avatar llega, y otra vez al cambiar de área. En el permiso se detiene: decide la persona.
import type { Acompanante } from '../avatar/acompanante';
import { prefersReducedMotion } from '../motion';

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

export function iniciarRonda(mei: Acompanante) {
  const seccion = document.querySelector<HTMLElement>('[data-ronda]');
  if (!seccion) return;
  const datos = JSON.parse(seccion.dataset.ronda!) as Datos;
  const $ = <T extends HTMLElement>(q: string) => seccion.querySelector<T>(q)!;
  const filas = [...seccion.querySelectorAll<HTMLElement>('.ronda > li')];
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

  const decidir = (autoriza: boolean) => {
    turno++;
    paso(4);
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

  areas.forEach((b, i) => b.addEventListener('click', () => void correr(i)));
  si.addEventListener('click', () => decidir(true));
  no.addEventListener('click', () => decidir(false));

  return {
    /** La primera vez que se ve, corre sola. */
    llegar() {
      if (!corrio) setTimeout(() => mei.en === 'trabaja' && !corrio && void correr(0), 700);
    },
  };
}
