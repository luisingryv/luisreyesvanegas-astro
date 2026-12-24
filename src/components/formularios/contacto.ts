// Une la página con su contacto (24 dic 2026): el mensaje de WhatsApp y el formulario corto llevan
// lo que la persona eligió. Las piezas de la página avisan con `traer()`; los enlaces con
// data-interes cambian el interés del formulario.
import { enlaceDeWhatsapp, mensajeDeWhatsapp, type TextosWhatsapp } from '../../lib/whatsapp';

interface Datos {
  textos: TextosWhatsapp;
  pagina: { de: string; quiero: string };
  trae: string;
  intereses: Record<string, { quiero?: string; ademas?: string; trae?: string }>;
}

export interface Traido {
  /** Tema elegido, para el mensaje ("costos de nube"). */
  tema?: string;
  /** Frase completa que se suma al mensaje ("Armé a Lupe, para soporte."). */
  frase?: string;
  /** Cómo se nombra lo que trae en "Traes:". */
  trae?: string;
  /** Intereses a los que aplica la frase; por defecto, todos. */
  solo?: string[];
}

const EVENTO = 'contacto-trae';
/** Avisa al contacto de la página qué eligió la persona. */
export const traer = (detalle: Traido) =>
  document.dispatchEvent(new CustomEvent<Traido>(EVENTO, { detail: detalle }));

/** País probable según la zona horaria, para no obligar a buscarlo en la lista. */
const PAIS_DE_ZONA: Record<string, string> = {
  Bogota: 'CO',
  Mexico_City: 'MX',
  Monterrey: 'MX',
  Lima: 'PE',
  Guayaquil: 'EC',
  Santiago: 'CL',
  Caracas: 'VE',
  Panama: 'PA',
  Costa_Rica: 'CR',
  Guatemala: 'GT',
  El_Salvador: 'SV',
  Tegucigalpa: 'HN',
  Santo_Domingo: 'DO',
  Puerto_Rico: 'PR',
  Montevideo: 'UY',
  Asuncion: 'PY',
  La_Paz: 'BO',
  Buenos_Aires: 'AR',
  Madrid: 'ES',
  New_York: 'US',
  Chicago: 'US',
  Denver: 'US',
  Los_Angeles: 'US',
  Sao_Paulo: 'BR',
};

export function conectarContacto() {
  const seccion = document.querySelector<HTMLElement>('[data-contacto]');
  const form = seccion?.querySelector<HTMLFormElement>('form[data-formulario="rapido"]');
  if (!seccion || !form) return;
  const datos = JSON.parse(seccion.dataset.contacto!) as Datos;
  const recado = seccion.querySelector<HTMLElement>('[data-recado]');
  const etiqueta = seccion.querySelector<HTMLElement>('[data-trae]');
  const detalle = form.elements.namedItem('detalle') as HTMLInputElement;
  const nombre = form.elements.namedItem('nombre') as HTMLInputElement;
  const pais = form.elements.namedItem('pais') as HTMLSelectElement;
  const radios = [...form.querySelectorAll<HTMLInputElement>('input[name="interes"]')];
  let traido: Traido = {};
  // En Nube, la llamada o la sesión solo entran al mensaje si la persona las eligió.
  let eligio = false;

  const refrescar = () => {
    const valor = radios.find((r) => r.checked)?.value ?? '';
    const interes = datos.intereses[valor] ?? {};
    const aplica = !traido.solo || traido.solo.includes(valor);
    const { frase, tema } = traido;
    const mensaje = mensajeDeWhatsapp(
      { ...datos.textos, general: datos.pagina },
      {
        nombre: nombre.value.trim() || undefined,
        quiero: interes.quiero,
        tema,
        ademas: [aplica && frase, eligio && interes.ademas].filter(Boolean).join(' '),
      },
    );
    if (recado && recado.textContent !== mensaje) recado.textContent = mensaje;
    if (etiqueta) {
      etiqueta.textContent = (aplica && traido.trae) || interes.trae || datos.trae;
    }
    detalle.value = (aplica && (frase ?? tema)) || '';
    for (const a of document.querySelectorAll<HTMLAnchorElement>('a[data-wa]')) {
      a.href = enlaceDeWhatsapp(a.href.split('?')[0]!, mensaje);
    }
  };

  form.addEventListener('input', refrescar);
  form.addEventListener('reset', () => setTimeout(refrescar));
  form.addEventListener('change', (e) => {
    if ((e.target as HTMLInputElement).name === 'interes') eligio = true;
    refrescar();
  });
  document.addEventListener(EVENTO, (e) => {
    traido = { ...traido, ...(e as CustomEvent<Traido>).detail };
    refrescar();
  });
  document.addEventListener('click', (e) => {
    const valor = (e.target as Element).closest<HTMLElement>('[data-interes]')?.dataset.interes;
    const radio = radios.find((r) => r.value === valor);
    if (!radio) return;
    radio.checked = true;
    eligio = true;
    refrescar();
  });

  const zona = Intl.DateTimeFormat().resolvedOptions().timeZone?.split('/').pop() ?? '';
  const probable = PAIS_DE_ZONA[zona];
  if (probable && pais.value !== probable) {
    pais.value = probable;
    pais.dispatchEvent(new Event('change', { bubbles: true }));
  }
  refrescar();
}
