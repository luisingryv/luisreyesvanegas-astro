// Deja a Mei lista en el sitio. Luis lo abre en su Mac, después de publicar el sitio:
//   node scripts/mei/encender.mjs <instrucciones.md> [https://luisreyesvanegas.com]
//   1. La primera vez crea MEI_TOKEN_REVISION, lo guarda en el Llavero del Mac y lo copia para
//      pegarlo en Hostinger.
//   2. Cuando el sitio ya lo reconoce, carga las reglas de Mei (no están en el código porque el
//      repositorio es público) y dice si quedó encendida.
// Se puede repetir: si nada cambió, no hace nada. El token nunca se muestra en la pantalla.
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const [archivo, sitio = 'https://luisreyesvanegas.com'] = process.argv.slice(2);
const LLAVERO = '-a mei -s MEI_TOKEN_REVISION';

const salir = (mensaje, codigo = 1) => {
  console.log(`\n${mensaje}`);
  process.exit(codigo);
};

/** Corre un comando; lo secreto va por la entrada, no en los argumentos. */
const correr = (comando, args, entrada = '') =>
  new Promise((listo) => {
    const p = spawn(comando, args, { stdio: ['pipe', 'pipe', 'ignore'] });
    let salida = '';
    p.stdout.on('data', (d) => (salida += d));
    p.stdin.on('error', () => {});
    p.on('error', () => listo({ bien: false, salida }));
    p.on('close', (codigo) => listo({ bien: codigo === 0, salida }));
    p.stdin.end(entrada);
  });

const leerToken = async () => {
  const { bien, salida } = await correr('security', [
    'find-generic-password',
    ...LLAVERO.split(' '),
    '-w',
  ]);
  return bien ? salida.trim() : '';
};

if (!archivo) salir('Falta el archivo con las reglas de Mei.');
const reglas = (await readFile(archivo, 'utf8')).trim();

let token = await leerToken();
if (!token) {
  const nuevo = randomBytes(32).toString('hex');
  await correr('security', ['-i'], `add-generic-password ${LLAVERO} -w ${nuevo}\n`);
  token = await leerToken();
  if (token !== nuevo) salir('No pude guardar el token en el Llavero de este Mac.');
}

const pedir = async (ruta, opciones = {}) => {
  try {
    return await fetch(`${sitio}${ruta}`, {
      ...opciones,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(20_000),
      redirect: 'error',
    });
  } catch {
    return salir(`No pude conectarme con ${sitio}. Revisa tu internet y vuelve a abrirlo.`);
  }
};

const actual = await pedir('/api/mei/revision?ver=instrucciones');
// 404: el sitio nuevo no está publicado. 401: está, pero sin este token.
if (actual.status === 404 || actual.status === 401) {
  if (!(await correr('pbcopy', [], token)).bien) {
    salir('No pude copiar el token. Vuelve a abrir este archivo.');
  }
  salir(`Copié el token de Mei. En Hostinger, en las variables del sitio:
  Nombre: MEI_TOKEN_REVISION
  Valor:  pega lo copiado (Cmd + V)
Guarda y vuelve a abrir este archivo ${actual.status === 404 ? 'cuando el sitio nuevo esté publicado' : 'cuando el sitio reinicie'}.
No lo pegues en ningún chat.`);
}
if (!actual.ok) salir(`El sitio respondió con una falla (${actual.status}). Avísale a Claude.`);

if ((await actual.json()).texto?.trim() === reglas) {
  console.log('Las reglas de Mei ya estaban al día.');
} else {
  const r = await pedir('/api/mei/revision', {
    method: 'POST',
    body: JSON.stringify({ accion: 'instrucciones', texto: reglas }),
  });
  if (!r.ok) salir(`No se pudieron cargar las reglas (${r.status}). Avísale a Claude.`);
  console.log('Reglas de Mei cargadas.');
}

const { activa } = await (await pedir('/api/mei')).json();
if (activa) salir('Mei está encendida en el sitio.', 0);
salir(`Falta la llave de Claude. En Hostinger, en las variables del sitio:
  Nombre: ANTHROPIC_API_KEY
  Valor:  la llave que creaste en platform.claude.com
Guarda, espera a que el sitio reinicie y vuelve a abrir este archivo.`);
