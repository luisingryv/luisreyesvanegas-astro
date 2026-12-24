// Lo que Mei sabe: solo textos aprobados y publicados en el sitio, tomados de las colecciones de
// contenido (la misma idea de llms.txt). Si un texto del sitio cambia, Mei cambia con él. No entra
// el CV (no está enlazado) ni nada que no se lea en una página pública.
import { evoluteccUrl, whatsapp } from '../../config/site';
import { localizedPath, type RouteKey } from '../../i18n/routes';
import { getAgenda } from '../agenda';
import { HORARIO } from '../agenda/horario';
import {
  getBio,
  getCasos,
  getEventos,
  getPaginaAdopcionIa,
  getPaginaConsultoria,
  getPaginaHome,
  getPaginaPrensa,
  getPaginaProductos,
  getPaginaProgramasAws,
  getPaginaSpeaker,
  getPrincipios,
  getPuertas,
  getServicio,
} from '../content';

const IDIOMA = 'es';
const SERVICIOS = [
  'sesion-de-arquitectura',
  'optimizar-costos',
  'escalar-infraestructura',
  'retainers',
] as const;

const ruta = (r: RouteKey, ancla?: string) => localizedPath(IDIOMA, r, ancla);
const preguntas = (lista: { pregunta: string; respuesta: string }[]) =>
  lista.map((p) => `- ${p.pregunta} ${p.respuesta}`);

async function escribir(): Promise<string> {
  const [
    bio,
    home,
    principios,
    puertas,
    consultoria,
    servicios,
    adopcion,
    programas,
    productos,
    casos,
    speaker,
    eventos,
    prensa,
  ] = await Promise.all([
    getBio(IDIOMA),
    getPaginaHome(IDIOMA),
    getPrincipios(IDIOMA),
    getPuertas(IDIOMA),
    getPaginaConsultoria(IDIOMA),
    Promise.all(SERVICIOS.map((id) => getServicio(id, IDIOMA))),
    getPaginaAdopcionIa(IDIOMA),
    getPaginaProgramasAws(IDIOMA),
    getPaginaProductos(IDIOMA),
    getCasos(IDIOMA),
    getPaginaSpeaker(IDIOMA),
    getEventos(IDIOMA),
    getPaginaPrensa(IDIOMA),
  ]);
  const trama = productos.portafolio.productos[0];

  return [
    'Los textos vienen de las páginas del sitio y están en primera persona porque ahí habla Luis.',
    '',
    '## Quién es Luis',
    bio.largos.at(-1)?.texto ?? home.hero.bajada,
    ...principios.map((p) => `- ${p}`),
    '',
    `## Nube: consultoría (${ruta('consultoria')})`,
    consultoria.descripcion,
    'Lo que resuelve:',
    ...puertas.map((p) => `- ${p.dolor} ${p.oferta} (${p.prueba})`),
    'Cómo trabaja:',
    ...consultoria.pasos.items.map((p) => `- ${p.titulo}: ${p.texto}`),
    'Formas de trabajar:',
    // Un tramo con texto propio solo trae enlaces en su lista: no son parte de lo que incluye.
    ...consultoria.formas.tramos.map((f) => {
      const incluye = f.texto ?? `${f.items.map((i) => i.texto).join(', ')}.`;
      return `- ${f.titulo}, ${f.bajada.toLowerCase()}. ${incluye}`;
    }),
    `Para agendar (${ruta('consultoria', 'agenda')}): ${consultoria.contacto.intereses.map((i) => i.texto).join('; ')}.`,
    // Solo cuando la reserva está encendida: si no, el formulario no ofrece horas.
    ...(getAgenda()
      ? [
          `La llamada gratis se reserva ahí mismo: lunes y viernes, de ${HORARIO.desde}:00 a ${HORARIO.hasta}:00, hora de Colombia. La persona elige la hora y la confirma desde su correo.`,
        ]
      : []),
    `${consultoria.noSoyParaTi.titulo}`,
    ...consultoria.noSoyParaTi.items.map((i) => `- ${i}`),
    'Preguntas frecuentes:',
    ...preguntas(consultoria.faq.items),
    '',
    ...servicios.flatMap((s) => [
      `## ${s.titulo} (${ruta(s.ruta)})`,
      s.hero.texto,
      ...s.entregables.items.map((e) => `- ${e.titulo}: ${e.texto}`),
      ...(s.proceso.nota ? [s.proceso.nota] : []),
      s.empezar.texto,
      ...preguntas(s.faq.items),
      '',
    ]),
    `## Adopción de IA (${ruta('adopcionIa')})`,
    `${adopcion.hero.titulo}. ${adopcion.hero.texto}`,
    `${adopcion.control.titulo}. ${adopcion.crea.texto}`,
    ...adopcion.control.promesas.map((p) => `- ${p}`),
    'Etapas:',
    ...adopcion.camino.etapas.map((e) => `- ${e.nombre}: ${e.texto}`),
    `${adopcion.camino.taller.titulo}: ${adopcion.camino.taller.texto}`,
    'Preguntas frecuentes:',
    ...preguntas(adopcion.faq.items),
    `Para empezar (${ruta('adopcionIa', 'contacto')}): ${adopcion.contacto.intereses.map((i) => i.quiero ?? i.texto).join(' ')}`,
    '',
    `## Programa MAP de AWS (${ruta('programasAws')})`,
    programas.hero.texto,
    programas.idea.texto,
    'Para quién es:',
    ...programas.rutas.lista.map((r) => `- ${r.titulo}: ${r.texto} ${r.umbral}.`),
    programas.rutas.nota,
    'Antes de migrar:',
    `- ${programas.inicio.assessment.titulo}: ${programas.inicio.assessment.texto} ${programas.inicio.assessment.sello}. ${programas.inicio.assessment.aplica}`,
    `- ${programas.inicio.prueba.titulo}: ${programas.inicio.prueba.texto} ${programas.inicio.prueba.aplica}`,
    `${programas.costo.titulo} Cubre:`,
    ...programas.costo.cubre.map((c) => `- ${c}`),
    'Va por aparte:',
    ...programas.costo.aparte.map((a) => `- ${a}`),
    programas.costo.aviso,
    `${programas.nexa.nombre}: ${programas.nexa.texto}`,
    ...preguntas(programas.faq.lista),
    programas.evaluar.condiciones,
    '',
    `## Productos (${ruta('productos')})`,
    ...(trama ? [`${trama.nombre} (${trama.estado.toLowerCase()}): ${trama.texto}`] : []),
    productos.hero.texto,
    ...productos.logros.lista.map((l) => `- ${l.metrica}: ${l.texto}`),
    // Los productos de aliados, sin nombrar a sus dueños: eso solo va en la página de Productos.
    ...productos.portafolio.productos
      .slice(1)
      .map((p) => `Producto de un aliado: ${p.nombre} (${p.estado.toLowerCase()}): ${p.texto}`),
    `Demo: ${productos.caminos.empresas.texto}`,
    `Inversionistas: ${productos.caminos.inversionistas.texto} ${productos.caminos.inversionistas.aviso}`,
    '',
    `## Casos (${ruta('casos')})`,
    ...casos.map((c) => {
      const cifras = c.pagina?.cifras.map((x) => `${x.metrica} ${x.texto}`).join(' ');
      const donde = c.pagina ? ` (${ruta('casos')}/${c.id})` : '';
      const metrica = c.tarjeta.metrica ? `${c.tarjeta.metrica}. ` : '';
      return `- ${c.tarjeta.titulo}${donde}. ${metrica}${c.tarjeta.quien}.${c.pagina ? ` ${c.pagina.resumen} ${cifras}` : ''}`;
    }),
    '',
    `## EvolutecC: desarrollo de software a la medida (${evoluteccUrl('mei')})`,
    home.evolutecc.texto,
    '',
    `## Charlas (${ruta('speaker')})`,
    speaker.hero.texto,
    `Temáticas: ${[...speaker.tematicas.filaA, ...speaker.tematicas.filaB].join(', ')}.`,
    ...speaker.formatos.lista.map((f) => `- ${f.nombre}: ${f.texto}`),
    speaker.formatos.honorarios,
    `Para invitarlo: ${ruta('speaker', 'invitar')}. Eventos recientes (todos en ${ruta('eventos')}):`,
    ...eventos.slice(0, 5).map((e) => `- ${e.evento} · ${e.cuando}`),
    '',
    `## Prensa (${ruta('prensa')})`,
    prensa.hero.texto,
    `Fotos: ${prensa.fotos.texto}`,
    ...(bio.largos[0] ? [`Bio corta, para usar tal cual: ${bio.largos[0].texto}`] : []),
    `Para una nota (${ruta('prensa', 'contacto-prensa')}): ${prensa.contacto.texto}`,
    '',
    '## Contacto y otras páginas',
    ...(whatsapp ? [`- WhatsApp: ${whatsapp.url}`] : []),
    `- Formulario de contacto: ${ruta('contacto')}`,
    `- Historia de Luis: ${ruta('sobreMi')}`,
    `- Noticias de nube e IA, en español: ${ruta('noticias')}`,
    `- Política de datos personales: ${ruta('privacidad')}. Para conocer, corregir o borrar tus datos, el correo está en esa página.`,
  ].join('\n');
}

let guardado: Promise<string> | undefined;

/** Se arma una vez por proceso: el contenido no cambia hasta el siguiente despliegue. */
export function conocimientoDelSitio(): Promise<string> {
  guardado ??= escribir().catch((error: unknown) => {
    guardado = undefined;
    throw error;
  });
  return guardado;
}
