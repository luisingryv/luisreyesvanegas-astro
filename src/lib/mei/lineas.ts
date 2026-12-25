// Lee la respuesta del chat a medida que llega: una línea JSON por evento.
export async function* leerLineas<T>(cuerpo: ReadableStream<Uint8Array>): AsyncGenerator<T> {
  const lector = cuerpo.getReader();
  const decodificador = new TextDecoder();
  let pendiente = '';
  while (true) {
    const { done, value } = await lector.read();
    pendiente += done ? decodificador.decode() : decodificador.decode(value, { stream: true });
    const lineas = pendiente.split('\n');
    pendiente = done ? '' : lineas.pop()!;
    for (const linea of lineas) if (linea.trim() !== '') yield JSON.parse(linea) as T;
    if (done) return;
  }
}
