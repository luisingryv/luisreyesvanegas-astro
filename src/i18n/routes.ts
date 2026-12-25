import type { Locale } from './config';

// Mismo slug en los tres idiomas (sitemap: /es, /en, /pt).
export const routes = {
  home: '',
  consultoria: 'consultoria',
  sesionArquitectura: 'consultoria/sesion-de-arquitectura',
  optimizarCostos: 'consultoria/optimizar-costos',
  escalarInfraestructura: 'consultoria/escalar-infraestructura',
  retainers: 'consultoria/retainers',
  adopcionIa: 'consultoria/adopcion-ia',
  productos: 'productos',
  programasAws: 'programas-aws',
  casos: 'casos',
  eventos: 'eventos',
  sobreMi: 'sobre-mi',
  speaker: 'speaker',
  prensa: 'prensa',
  contacto: 'contacto',
  // Confirmación de la llamada gratis: se llega desde el correo; no va en el menú ni en el sitemap.
  confirmarLlamada: 'agenda/confirmar',
  cv: 'cv',
  // Noticias (21 nov 2026): índice; cada noticia vive en noticias/<id>.
  noticias: 'noticias',
  // Páginas de las galerías de fotos (galerias/<id>): las abre el visor; sin índice propio.
  galerias: 'galerias',
  // Dos páginas legales (Luis, 20 nov 2026).
  privacidad: 'legal/privacidad',
  terminos: 'legal/terminos',
} as const;

export type RouteKey = keyof typeof routes;

/**
 * Sección del menú a la que pertenece cada subpágina (para marcarla como actual). Adopción de IA
 * tiene su propio lugar en el submenú de Consultoría desde el 24 dic 2026.
 */
export const seccionDe: Partial<Record<RouteKey, RouteKey>> = {
  sesionArquitectura: 'consultoria',
  optimizarCostos: 'consultoria',
  escalarInfraestructura: 'consultoria',
  retainers: 'consultoria',
};

export function localizedPath(locale: Locale, route: RouteKey, hash?: string): string {
  const slug = routes[route];
  const path = slug ? `/${locale}/${slug}` : `/${locale}`;
  return hash ? `${path}#${hash}` : path;
}
