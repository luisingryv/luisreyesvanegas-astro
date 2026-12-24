// Freno por visitante, en memoria: la IP no se guarda en la base ni en los registros. Si el
// servidor se reinicia se empieza de cero; el tope diario, que sí sale de la base, sigue vigente.

const HORA = 60 * 60 * 1000;

export function crearFreno(maximo: number, ventana = HORA, maximoClaves = 5000) {
  const usos = new Map<string, number[]>();
  return {
    /** true si puede seguir; cuenta este uso. */
    permitir(clave: string, ahora = Date.now()): boolean {
      const recientes = (usos.get(clave) ?? []).filter((t) => ahora - t < ventana);
      if (recientes.length >= maximo) {
        usos.set(clave, recientes);
        return false;
      }
      recientes.push(ahora);
      usos.delete(clave);
      usos.set(clave, recientes);
      // Sin crecer sin límite: sale la clave que lleva más tiempo sin usarse.
      if (usos.size > maximoClaves) usos.delete(usos.keys().next().value!);
      return true;
    },
  };
}
