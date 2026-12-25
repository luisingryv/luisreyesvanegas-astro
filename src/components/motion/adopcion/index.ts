// Une las piezas de Adopción de IA (24 dic 2026).
import { acompanante } from '../avatar/acompanante';
import { iniciarCamino } from './camino';
import { iniciarControl } from './control';
import { iniciarCrea } from './crea';
import { iniciarRonda } from './ronda';
import type { NombreGesto } from '../avatar/gestos';

export function iniciarAdopcion() {
  const invita = document.querySelector<HTMLElement>('[data-gestos]');
  if (!invita) return;
  const mei = acompanante();
  mei.etiquetaMei = invita.textContent!.trim();
  const ronda = iniciarRonda(mei);
  iniciarControl(mei);
  const camino = iniciarCamino();
  iniciarCrea(mei, (aspecto) => camino?.vestir(aspecto));

  // Al tocarla, un gesto distinto cada vez; en el hero dice qué significa.
  const gestos = JSON.parse(invita.dataset.gestos!) as { gesto: NombreGesto; texto: string }[];
  let siguiente = 0;
  mei.alTocar = (puesto) => {
    const { gesto, texto } = gestos[siguiente++ % gestos.length]!;
    mei.hacer(gesto);
    if (puesto === 'hero') invita.textContent = texto;
  };
  mei.alLlegar = (puesto) => {
    if (puesto === 'trabaja') ronda?.llegar();
  };
  document.addEventListener('formulario:enviado', () => {
    if (mei.en === 'contacto') mei.hacer('celebrando');
  });
}
