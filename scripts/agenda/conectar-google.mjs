// Conecta la agenda de la llamada gratis con el Google Calendar de Luis. Se corre una sola vez en
// su Mac, después de crear el acceso en https://console.cloud.google.com/auth/overview/personal
// (tipo "App de escritorio") y descargar el archivo JSON:
//   node scripts/agenda/conectar-google.mjs [archivo.json]
//   1. Abre Google para que Luis acepte los dos permisos (ver src/lib/agenda/google.ts).
//   2. Crea el calendario "Llamadas gratis" y prueba una cita con Meet, que borra enseguida.
//   3. Deja las cuatro variables en el portapapeles y en .env.agenda, listas para Hostinger.
// Las llaves nunca se muestran en la pantalla.
import { execFile, spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as esperar } from 'node:timers/promises';

const PERMISOS = [
  'https://www.googleapis.com/auth/calendar.events.freebusy',
  'https://www.googleapis.com/auth/calendar.app.created',
];
const CALENDARIO = 'https://www.googleapis.com/calendar/v3';

const salir = (mensaje) => {
  console.error(`\n${mensaje}`);
  process.exit(1);
};
const abrir = (url) =>
  execFile('open', [url], (error) => error && console.log(`Abre esta dirección:\n${url}`));

/** El archivo que se pasa al comando o el client_secret más reciente de Descargas. */
async function buscarArchivo() {
  if (process.argv[2]) return process.argv[2];
  const carpeta = join(homedir(), 'Downloads');
  const nombres = (await readdir(carpeta)).filter((n) => /^client_secret.*\.json$/.test(n));
  const archivos = await Promise.all(
    nombres.map(async (n) => ({
      ruta: join(carpeta, n),
      t: (await stat(join(carpeta, n))).mtimeMs,
    })),
  );
  return archivos.sort((a, b) => b.t - a.t)[0]?.ruta;
}

const archivo = await buscarArchivo();
if (!archivo)
  salir('No encontré el archivo client_secret….json en Descargas. Descárgalo de Google.');
const { installed: cliente } = JSON.parse(await readFile(archivo, 'utf8'));
if (!cliente) salir('Ese archivo no es de una "App de escritorio". Crea el acceso con ese tipo.');

// 1. Permiso de Luis, con PKCE y un servidor que solo escucha en este computador.
const verificador = randomBytes(32).toString('base64url');
const estado = randomBytes(16).toString('base64url');
const servidor = createServer();
await new Promise((listo) => servidor.listen(0, '127.0.0.1', listo));
const retorno = `http://127.0.0.1:${servidor.address().port}`;

const codigo = new Promise((resolver) => {
  servidor.on('request', (peticion, respuesta) => {
    const url = new URL(peticion.url, retorno);
    if (url.pathname !== '/') return respuesta.writeHead(404).end();
    const code = url.searchParams.get('state') === estado && url.searchParams.get('code');
    respuesta.writeHead(code ? 200 : 400, { 'Content-Type': 'text/plain; charset=utf-8' });
    respuesta.end(code ? 'Listo. Vuelve a la Terminal.' : 'No se dio el permiso.');
    if (code) resolver(code);
    else if (url.searchParams.get('error'))
      salir('Google no recibió el permiso. Vuelve a correrlo.');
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
abrir(permiso.href);
const code = await codigo;
servidor.close();
servidor.closeAllConnections();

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
if (!token.ok) salir(`Google no entregó el permiso (${token.status}).`);
const { access_token, refresh_token, scope } = await token.json();
if (!refresh_token || PERMISOS.some((p) => !scope.split(' ').includes(p))) {
  salir('Faltó marcar uno de los dos permisos. Vuelve a correr el comando.');
}

const pedir = (metodo, ruta, cuerpo) =>
  fetch(`${CALENDARIO}${ruta}`, {
    method: metodo,
    headers: { Authorization: `Bearer ${access_token}`, 'Content-Type': 'application/json' },
    ...(cuerpo && { body: JSON.stringify(cuerpo) }),
  });

// 2. Calendario propio. Si la API está apagada, abre la página para encenderla y espera.
const LIMITE = Date.now() + 5 * 60_000;
let creado;
for (let avisado = false; ; await esperar(5000)) {
  creado = await pedir('POST', '/calendars', {
    summary: 'Llamadas gratis',
    timeZone: 'America/Bogota',
  });
  if (creado.ok) break;
  const detalle = await creado.text();
  if (!/accessNotConfigured|SERVICE_DISABLED/.test(detalle) || Date.now() > LIMITE) {
    salir(`No se pudo crear el calendario (${creado.status}).`);
  }
  if (!avisado) {
    console.log('Falta activar Google Calendar. En la página que se abre, pulsa "Habilitar".');
    console.log('Yo sigo solo cuando quede activa; puede tardar un par de minutos.');
    abrir(
      `https://console.cloud.google.com/apis/library/calendar-json.googleapis.com?project=${cliente.project_id}`,
    );
    avisado = true;
  }
}
const { id } = await creado.json();

// 3. Las llaves se guardan antes de probar: si la prueba falla, no hay que repetir el permiso.
const variables = [
  `GOOGLE_CLIENTE_ID=${cliente.client_id}`,
  `GOOGLE_CLIENTE_SECRETO=${cliente.client_secret}`,
  `GOOGLE_TOKEN_RENOVACION=${refresh_token}`,
  `GOOGLE_CALENDARIO_LLAMADAS=${id}`,
  '',
].join('\n');
await writeFile('.env.agenda', variables, { mode: 0o600 });
const copiadas = await new Promise((listo) => {
  const portapapeles = spawn('pbcopy');
  portapapeles.on('error', () => listo(false));
  portapapeles.on('close', (salida) => listo(salida === 0));
  portapapeles.stdin.on('error', () => {});
  portapapeles.stdin.end(variables);
});

// 4. Prueba real, sin invitados: leer lo ocupado, crear una cita con Meet y borrarla.
const inicio = new Date(Date.now() + 24 * 60 * 60_000);
const fin = new Date(inicio.getTime() + 20 * 60_000);
const ocupado = await pedir('POST', '/freeBusy', {
  timeMin: inicio.toISOString(),
  timeMax: fin.toISOString(),
  items: [{ id: 'primary' }, { id }],
});
const calendarios = ocupado.ok ? Object.values((await ocupado.json()).calendars) : [];
const lee = calendarios.length === 2 && calendarios.every((c) => !c.errors);

const eventos = `/calendars/${encodeURIComponent(id)}/events`;
const cita = await pedir('POST', `${eventos}?conferenceDataVersion=1&sendUpdates=none`, {
  summary: 'Prueba de la agenda',
  start: { dateTime: inicio.toISOString() },
  end: { dateTime: fin.toISOString() },
  conferenceData: {
    createRequest: { requestId: estado, conferenceSolutionKey: { type: 'hangoutsMeet' } },
  },
});
const evento = cita.ok ? await cita.json() : null;
const borrada = evento && (await pedir('DELETE', `${eventos}/${evento.id}?sendUpdates=none`)).ok;

const marca = (bien) => (bien ? 'sí' : 'NO');
console.log(`
Conectado. Resultado de la prueba:
  Lee si estás ocupado:   ${marca(lee)}
  Crea la cita:           ${marca(evento)}
  La cita trae Meet:      ${marca(evento?.hangoutLink)}
  Borró la cita de prueba: ${marca(borrada)}

${copiadas ? 'Las cuatro variables quedaron en el portapapeles y' : 'Las cuatro variables quedaron'} en el archivo .env.agenda de esta carpeta.
No las pegues en ningún chat.`);
