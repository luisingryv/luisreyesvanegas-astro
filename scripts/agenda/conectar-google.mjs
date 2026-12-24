// Conecta la agenda de la llamada gratis con el Google Calendar de Luis. Se corre una sola vez en
// su Mac:  node scripts/agenda/conectar-google.mjs ~/Downloads/client_secret_….json
//   1. Abre Google en el navegador para que Luis acepte los dos permisos (ver src/lib/agenda/google.ts).
//   2. Crea el calendario "Llamadas gratis" en su cuenta.
//   3. Deja las cuatro variables en .env.agenda (no se sube al repositorio) para copiarlas en Hostinger.
// Nada de eso se muestra en la pantalla.
import { execFile } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';

const PERMISOS = [
  'https://www.googleapis.com/auth/calendar.events.freebusy',
  'https://www.googleapis.com/auth/calendar.app.created',
];

const archivo = process.argv[2];
if (!archivo) {
  console.error(
    'Falta el archivo de Google: node scripts/agenda/conectar-google.mjs <archivo.json>',
  );
  process.exit(1);
}
const { installed: cliente } = JSON.parse(await readFile(archivo, 'utf8'));
if (!cliente) {
  console.error('Ese archivo no es de un cliente de tipo "App de escritorio".');
  process.exit(1);
}

const verificador = randomBytes(32).toString('base64url');
const estado = randomBytes(16).toString('base64url');

const servidor = createServer();
await new Promise((listo) => servidor.listen(0, '127.0.0.1', listo));
const retorno = `http://127.0.0.1:${servidor.address().port}`;

const codigo = new Promise((resolver, rechazar) => {
  servidor.on('request', (peticion, respuesta) => {
    const url = new URL(peticion.url, retorno);
    if (url.pathname !== '/') return respuesta.writeHead(404).end();
    const valido = url.searchParams.get('state') === estado && url.searchParams.get('code');
    respuesta.writeHead(valido ? 200 : 400, { 'Content-Type': 'text/plain; charset=utf-8' });
    respuesta.end(valido ? 'Listo. Ya puedes cerrar esta pestaña.' : 'No se pudo conectar.');
    if (valido) resolver(url.searchParams.get('code'));
    else rechazar(new Error(url.searchParams.get('error') ?? 'respuesta inválida'));
  });
});

const permiso = new URL('https://accounts.google.com/o/oauth2/v2/auth');
permiso.search = new URLSearchParams({
  client_id: cliente.client_id,
  redirect_uri: retorno,
  response_type: 'code',
  scope: PERMISOS.join(' '),
  access_type: 'offline',
  prompt: 'consent',
  state: estado,
  code_challenge: createHash('sha256').update(verificador).digest('base64url'),
  code_challenge_method: 'S256',
}).toString();
console.log('Abriendo Google. Entra con tu cuenta y marca los dos permisos.');
execFile('open', [permiso.href]);

const code = await codigo;
servidor.close();

const token = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  body: new URLSearchParams({
    client_id: cliente.client_id,
    client_secret: cliente.client_secret,
    code,
    code_verifier: verificador,
    grant_type: 'authorization_code',
    redirect_uri: retorno,
  }),
});
if (!token.ok) throw new Error(`Google no dio el permiso (${token.status})`);
const { access_token, refresh_token, scope } = await token.json();
if (!refresh_token || PERMISOS.some((p) => !scope.split(' ').includes(p))) {
  throw new Error('Faltó marcar uno de los dos permisos. Vuelve a correr el comando.');
}

const calendario = await fetch('https://www.googleapis.com/calendar/v3/calendars', {
  method: 'POST',
  headers: { Authorization: `Bearer ${access_token}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ summary: 'Llamadas gratis', timeZone: 'America/Bogota' }),
});
if (!calendario.ok) throw new Error(`No se pudo crear el calendario (${calendario.status})`);
const { id } = await calendario.json();

await writeFile(
  '.env.agenda',
  [
    `GOOGLE_CLIENTE_ID=${cliente.client_id}`,
    `GOOGLE_CLIENTE_SECRETO=${cliente.client_secret}`,
    `GOOGLE_TOKEN_RENOVACION=${refresh_token}`,
    `GOOGLE_CALENDARIO_LLAMADAS=${id}`,
    '',
  ].join('\n'),
  { mode: 0o600 },
);
console.log('Listo. Las cuatro variables quedaron en .env.agenda: cópialas en Hostinger.');
