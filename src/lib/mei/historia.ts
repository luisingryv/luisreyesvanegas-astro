// Convierte lo guardado en la base en los mensajes que espera la API. El historial solo crece:
// los bloques de Mei vuelven tal como llegaron, que es lo que exige la API y conserva la caché.
import type Anthropic from '@anthropic-ai/sdk';
import type { MensajeMei } from '../../../db/schema';

type Mensaje = Anthropic.Beta.Messages.BetaMessageParam;

export type FilaHistoria = Pick<MensajeMei, 'rol' | 'texto' | 'bloques' | 'fin'>;

export function armarHistoria(filas: FilaHistoria[]): Mensaje[] {
  // Un mensaje rechazado por los filtros de la API no se vuelve a enviar: haría fallar el resto.
  const utiles: FilaHistoria[] = [];
  for (const fila of filas) {
    if (fila.rol === 'mei' && !fila.bloques?.length) {
      const anterior = utiles.findLastIndex((f) => f.rol === 'visitante');
      if (anterior >= 0) utiles.splice(anterior, 1);
      continue;
    }
    utiles.push(fila);
  }

  const mensajes: Mensaje[] = [];
  // Los avisos del sitio van después del mensaje del visitante: es donde la API los acepta.
  let avisos: string[] = [];
  let visitante: string[] = [];
  const cerrarTurno = () => {
    if (visitante.length === 0) return;
    mensajes.push({ role: 'user', content: visitante.join('\n\n') });
    if (avisos.length > 0) mensajes.push({ role: 'system', content: avisos.join('\n') });
    visitante = [];
    avisos = [];
  };
  for (const fila of utiles) {
    if (fila.rol === 'sistema') avisos.push(fila.texto);
    else if (fila.rol === 'visitante') visitante.push(fila.texto);
    else {
      cerrarTurno();
      mensajes.push(...(fila.bloques as Mensaje[]));
    }
  }
  cerrarTurno();
  return mensajes;
}
