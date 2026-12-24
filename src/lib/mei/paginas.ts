// El nombre de cada página para el aviso que recibe Mei. La ruta viene del navegador: a Mei solo
// le llega un nombre de esta lista, nunca el texto recibido.
import { routes, type RouteKey } from '../../i18n/routes';

const NOMBRES: Record<RouteKey, string> = {
  home: 'Inicio',
  consultoria: 'Nube',
  sesionArquitectura: 'Sesión de arquitectura',
  optimizarCostos: 'Optimizar costos',
  escalarInfraestructura: 'Escalar infraestructura',
  retainers: 'Retainers',
  adopcionIa: 'Adopción de IA',
  productos: 'Productos',
  programasAws: 'Programas de AWS',
  casos: 'Casos de éxito',
  eventos: 'Eventos y charlas',
  sobreMi: 'Sobre mí',
  speaker: 'Charlas',
  prensa: 'Kit de prensa',
  contacto: 'Contacto',
  confirmarLlamada: 'Confirmar la llamada',
  cv: 'CV',
  noticias: 'Noticias',
  galerias: 'Galerías',
  privacidad: 'Política de privacidad',
  terminos: 'Términos',
};

export function nombreDePagina(ruta: string): string {
  const slug = ruta.replace(/^\/(es|en|pt)(?=\/|$)/, '').replace(/^\/+|\/+$/g, '');
  const clave = (Object.keys(routes) as RouteKey[])
    .filter((k) => slug === routes[k] || (routes[k] !== '' && slug.startsWith(`${routes[k]}/`)))
    .sort((a, b) => routes[b].length - routes[a].length)[0];
  return clave ? NOMBRES[clave] : 'una página del sitio';
}
