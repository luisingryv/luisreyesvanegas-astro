// "Authorization: Bearer <token>" comparado en tiempo constante. Sin token configurado, no entra nadie.
import { timingSafeEqual } from 'node:crypto';

export function tokenValido(cabecera: string | null, esperado: string | undefined): boolean {
  if (!esperado || !cabecera?.startsWith('Bearer ')) return false;
  const a = Buffer.from(cabecera.slice(7));
  const b = Buffer.from(esperado);
  return a.length === b.length && timingSafeEqual(a, b);
}
