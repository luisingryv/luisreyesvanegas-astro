// "Tu empresa decide qué ve y qué puede hacer" (24 dic 2026): traza las líneas entre las fuentes y
// el avatar, y cambia el permiso de cada una al tocarla (sin acceso, consulta, actúa con permiso).
import type { Acompanante } from '../avatar/acompanante';
import { llenar } from '../../../lib/whatsapp';

interface Datos {
  niveles: { nombre: string; dice: string }[];
  fuentes: { nombre: string; enFrase: string; nivel: number }[];
  cambiar: string;
}

const SVG = 'http://www.w3.org/2000/svg';
const GESTOS = ['negando', 'asintiendo', 'saludando'] as const;

export function iniciarControl(mei: Acompanante) {
  const seccion = document.querySelector<HTMLElement>('[data-control]');
  if (!seccion) return;
  const datos = JSON.parse(seccion.dataset.control!) as Datos;
  const red = seccion.querySelector<HTMLElement>('[data-red]')!;
  const centro = seccion.querySelector<HTMLElement>('[data-centro]')!;
  const puesto = centro.querySelector<HTMLElement>('[data-puesto]')!;
  const dice = seccion.querySelector<HTMLElement>('[data-dice]')!;
  const lineas = seccion.querySelector<SVGSVGElement>('[data-lineas]')!;
  const botones = [...red.querySelectorAll<HTMLButtonElement>('.red-fuente')];
  const ancha = matchMedia('(min-width: 54rem)');

  // Por cada fuente: la línea y los datos que corren, de ida y de vuelta.
  const trazos = botones.map(() =>
    [undefined, 'ida', 'vuelta'].map((pulso) => {
      const trazo = document.createElementNS(SVG, 'path');
      if (pulso) trazo.dataset.pulso = pulso;
      lineas.append(trazo);
      return trazo;
    }),
  );

  const pintar = (i: number) => {
    const fuente = datos.fuentes[i]!;
    const nivel = datos.niveles[fuente.nivel]!;
    const boton = botones[i]!;
    boton.dataset.nivel = String(fuente.nivel);
    boton.querySelector('[data-permiso-nombre]')!.textContent = nivel.nombre;
    boton.setAttribute('aria-label', `${fuente.nombre}: ${nivel.nombre}. ${datos.cambiar}`);
    for (const trazo of trazos[i]!) trazo.dataset.nivel = String(fuente.nivel);
  };

  const trazar = () => {
    const R = red.getBoundingClientRect();
    if (!R.width) return;
    const p = puesto.getBoundingClientRect();
    const abajo = centro.getBoundingClientRect().bottom - R.top + 2;
    const cx = p.left + p.width / 2 - R.left;
    const cy = p.top + p.height / 2 - R.top;
    botones.forEach((boton, i) => {
      const r = boton.getBoundingClientRect();
      let d = '';
      if (ancha.matches) {
        const izquierda = i < 3;
        const x = (izquierda ? r.right : r.left) - R.left;
        const y = r.top + r.height / 2 - R.top;
        const x2 = cx + (izquierda ? -1 : 1) * p.width * 0.27;
        const y2 = cy + (y - cy) * 0.18;
        const m = (x + x2) / 2;
        d = `M${x} ${y}C${m} ${y} ${m} ${y2} ${x2} ${y2}`;
      } else if (i < 2) {
        // En el celular solo se conectan las dos de arriba; las demás quedan debajo.
        const x = r.left + r.width / 2 - R.left;
        const y = r.top - R.top;
        const m = (y + abajo) / 2;
        const x2 = cx + (x - cx) * 0.5;
        d = `M${x} ${y}C${x} ${m} ${x2} ${m} ${x2} ${abajo}`;
      }
      for (const trazo of trazos[i]!) trazo.setAttribute('d', d);
    });
  };

  botones.forEach((boton, i) => {
    pintar(i);
    boton.addEventListener('click', () => {
      const fuente = datos.fuentes[i]!;
      fuente.nivel = (fuente.nivel + 1) % 3;
      pintar(i);
      mei.hacer(GESTOS[fuente.nivel]!);
      dice.textContent = llenar(datos.niveles[fuente.nivel]!.dice, { fuente: fuente.enFrase });
    });
  });
  new ResizeObserver(trazar).observe(red);
}
