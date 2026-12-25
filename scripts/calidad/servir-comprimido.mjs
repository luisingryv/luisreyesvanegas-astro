// Sirve el sitio construido con compresión, para que Lighthouse mida lo que recibe un visitante.
// En producción Cloudflare comprime el HTML, los estilos y los scripts; el servidor de Node no lo
// hace, y sin esto cada página pesa hasta seis veces más que en luisreyesvanegas.com.
//   pnpm build && node scripts/calidad/servir-comprimido.mjs   → http://127.0.0.1:4399
import { spawn } from 'node:child_process';
import http from 'node:http';
import { createGzip } from 'node:zlib';

const HOST = '127.0.0.1';
const PUERTO = Number(process.env.PORT ?? 4399);
const PUERTO_SITIO = PUERTO + 1;
const TEXTO = /^(text\/|application\/(javascript|json|manifest\+json|xml)|image\/svg)/;

const sitio = spawn(process.execPath, ['dist/server/entry.mjs'], {
  env: { ...process.env, HOST, PORT: String(PUERTO_SITIO) },
  stdio: ['ignore', 'pipe', 'inherit'],
});
sitio.on('exit', (codigo) => process.exit(codigo ?? 1));
for (const senal of ['SIGINT', 'SIGTERM']) process.on(senal, () => sitio.kill(senal));

const servidor = http.createServer((pedido, respuesta) => {
  const interno = http.request(
    {
      host: HOST,
      port: PUERTO_SITIO,
      path: pedido.url,
      method: pedido.method,
      headers: pedido.headers,
    },
    (origen) => {
      const cabeceras = { ...origen.headers };
      const comprimir =
        pedido.method === 'GET' &&
        !cabeceras['content-encoding'] &&
        TEXTO.test(cabeceras['content-type'] ?? '') &&
        /\bgzip\b/.test(pedido.headers['accept-encoding'] ?? '');
      if (!comprimir) {
        respuesta.writeHead(origen.statusCode ?? 502, cabeceras);
        origen.pipe(respuesta);
        return;
      }
      delete cabeceras['content-length'];
      respuesta.writeHead(origen.statusCode ?? 502, {
        ...cabeceras,
        'content-encoding': 'gzip',
        vary: 'Accept-Encoding',
      });
      origen.pipe(createGzip()).pipe(respuesta);
    },
  );
  interno.on('error', () => respuesta.writeHead(502).end());
  pedido.pipe(interno);
});

// Empieza a escuchar cuando el sitio ya responde: Lighthouse espera el mensaje de abajo.
sitio.stdout.on('data', (texto) => {
  process.stdout.write(texto);
  if (!servidor.listening && String(texto).includes('Server listening')) {
    servidor.listen(PUERTO, HOST, () =>
      console.log(`Sitio comprimido en http://${HOST}:${PUERTO}`),
    );
  }
});
