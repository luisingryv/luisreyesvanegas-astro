// Un servidor que responde como la API de Claude, para probar a Mei sin gastar ni salir a internet.
// Cada petición toma la siguiente respuesta de la cola y queda guardada para revisarla.
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';

type Bloque =
  | { type: 'text'; text: string }
  | { type: 'thinking'; thinking: string; signature: string }
  | { type: 'tool_use'; id: string; name: string; input: unknown };
export interface RespuestaFalsa {
  contenido: Bloque[];
  fin?: string;
  /** Con un código distinto de 200, la petición falla. */
  estado?: number;
  /** JSON de la herramienta tal cual, para probar uno dañado. */
  jsonCrudo?: string;
}
export interface Peticion {
  cuerpo: {
    model: string;
    messages: { role: string; content: unknown }[];
    system: { text: string }[];
    tools: { name: string }[];
    [clave: string]: unknown;
  };
  betas: string;
}

export async function crearAnthropicFalso(puerto = 0) {
  const cola: RespuestaFalsa[] = [];
  const peticiones: Peticion[] = [];
  const servidor = createServer((req, res) => {
    let texto = '';
    req.on('data', (d) => (texto += d));
    req.on('end', () => {
      peticiones.push({
        cuerpo: JSON.parse(texto) as Peticion['cuerpo'],
        betas: String(req.headers['anthropic-beta'] ?? ''),
      });
      const r = cola.shift() ?? { contenido: [{ type: 'text', text: 'Respuesta de prueba.' }] };
      if (r.estado && r.estado !== 200) {
        res.writeHead(r.estado, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ type: 'error', error: { type: 'api_error', message: 'falla' } }));
        return;
      }
      res.writeHead(200, { 'content-type': 'text/event-stream' });
      const mandar = (type: string, datos: object) =>
        res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...datos })}\n\n`);
      const usage = {
        input_tokens: 100,
        output_tokens: 1,
        cache_read_input_tokens: 5000,
        cache_creation_input_tokens: 200,
      };
      mandar('message_start', {
        message: {
          id: 'msg_1',
          type: 'message',
          role: 'assistant',
          model: 'claude-opus-5-6',
          content: [],
          stop_reason: null,
          stop_sequence: null,
          usage,
        },
      });
      r.contenido.forEach((bloque, index) => {
        if (bloque.type === 'text') {
          mandar('content_block_start', { index, content_block: { type: 'text', text: '' } });
          for (const parte of bloque.text.match(/.{1,12}/gs) ?? []) {
            mandar('content_block_delta', { index, delta: { type: 'text_delta', text: parte } });
          }
        } else if (bloque.type === 'thinking') {
          mandar('content_block_start', {
            index,
            content_block: { type: 'thinking', thinking: '', signature: '' },
          });
          mandar('content_block_delta', {
            index,
            delta: { type: 'signature_delta', signature: bloque.signature },
          });
        } else {
          mandar('content_block_start', { index, content_block: { ...bloque, input: {} } });
          mandar('content_block_delta', {
            index,
            delta: {
              type: 'input_json_delta',
              partial_json: r.jsonCrudo ?? JSON.stringify(bloque.input),
            },
          });
        }
        mandar('content_block_stop', { index });
      });
      mandar('message_delta', {
        delta: { stop_reason: r.fin ?? 'end_turn', stop_sequence: null },
        usage: { ...usage, output_tokens: 40 },
      });
      mandar('message_stop', {});
      res.end();
    });
  });
  await new Promise<void>((resolve) => servidor.listen(puerto, '127.0.0.1', resolve));
  return {
    url: `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`,
    peticiones,
    responder: (...respuestas: RespuestaFalsa[]) => cola.push(...respuestas),
    limpiar: () => {
      cola.length = 0;
      peticiones.length = 0;
    },
    cerrar: () => new Promise((resolve) => servidor.close(resolve)),
  };
}
