// Une las piezas de Nube (24 dic 2026).
import { iniciarCasos } from './casos';
import type { Nombres } from './escenas';
import { iniciarPasos } from './pasos';
import { iniciarProblemas } from './problemas';
import { Acompanante } from '../adopcion/acompanante';

export function iniciarNube() {
  const datos = document.querySelector<HTMLElement>('[data-nombres]')?.dataset.nombres;
  if (!datos) return;
  const nombres = JSON.parse(datos) as Nombres;
  iniciarProblemas(nombres);
  iniciarCasos(nombres);
  iniciarPasos(nombres);
  const mei = new Acompanante('Mei');
  mei.alTocar = () => mei.hacer('saludando');
  document.addEventListener('formulario:enviado', () => mei.hacer('celebrando'));
}
