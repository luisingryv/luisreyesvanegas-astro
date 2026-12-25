// "¿Cómo sería el de tu empresa?" (24 dic 2026): lo que la persona arma se ve en el avatar, en la
// maqueta del camino, en el mensaje de WhatsApp y en el formulario.
import type { Acompanante, Aspecto } from '../avatar/acompanante';
import { traer } from '../../formularios/contacto';
import { COLORES, contorno, type NombreColor, type NombreForma } from '../avatar/formas';
import type { NombreGesto } from '../avatar/gestos';
import { llenar } from '../../../lib/whatsapp';

interface Datos {
  nombres: string[];
  sinNombre: string;
  hola: string;
  recado: string;
  trae: string;
  trabajos: { valor: string; dice: string; enFrase: string }[];
}

export function iniciarCrea(mei: Acompanante, alCambiar: (aspecto: Aspecto) => void) {
  const seccion = document.querySelector<HTMLElement>('[data-crea]');
  const forma = seccion?.querySelector<HTMLFormElement>('[data-forma]');
  if (!seccion || !forma) return;
  const datos = JSON.parse(seccion.dataset.crea!) as Datos;
  const campo = forma.elements.namedItem('nombre') as HTMLInputElement;
  const grupo = (nombre: string) => [
    ...forma.querySelectorAll<HTMLInputElement>(`input[name="${nombre}"]`),
  ];
  const [formas, colores, trabajos] = ['forma', 'color', 'trabajo'].map(grupo) as [
    HTMLInputElement[],
    HTMLInputElement[],
    HTMLInputElement[],
  ];
  const elegido = (radios: HTMLInputElement[]) => radios.find((r) => r.checked)!.value;
  const placa = seccion.querySelector<HTMLElement>('[data-placa]')!;
  const hola = seccion.querySelector<HTMLElement>('[data-hola]')!;
  const dibujos = [...forma.querySelectorAll<SVGElement>('.crea-formas svg')];
  const propios = [...document.querySelectorAll<HTMLElement>('[data-puesto][data-propio]')];

  const pintar = (gesto?: NombreGesto, avisar = true) => {
    const nombre = campo.value.trim() || datos.sinNombre;
    const suForma = elegido(formas) as NombreForma;
    const suColor = elegido(colores) as NombreColor;
    const trabajo = datos.trabajos.find((t) => t.valor === elegido(trabajos))!;
    const color = COLORES[suColor];
    placa.textContent = nombre;
    hola.textContent = `${llenar(datos.hola, { nombre })} ${trabajo.dice}`;
    seccion.style.setProperty('--fondo', color.fondo);
    // Las formas para elegir y los dibujos planos toman el color elegido.
    const colorear = (svg: Element) => {
      svg.querySelector('path')!.setAttribute('fill', color.cuerpo);
      svg
        .querySelectorAll('ellipse:not(:first-of-type)')
        .forEach((ojo) => ojo.setAttribute('fill', color.ojos));
    };
    dibujos.forEach(colorear);
    for (const puesto of propios) {
      puesto.querySelector('.puesto-huella path')!.setAttribute('d', contorno(suForma, 38));
      const plano = puesto.querySelector('.puesto-plano')!;
      plano.querySelector('path')!.setAttribute('d', contorno(suForma));
      colorear(plano);
    }
    const aspecto = { forma: suForma, color: suColor, etiqueta: nombre };
    mei.propio = aspecto;
    mei.vestir();
    alCambiar(aspecto);
    if (gesto && (mei.en === 'crea' || mei.en === 'contacto')) mei.hacer(gesto);
    if (!avisar) return;
    const valores = { nombre, trabajo: trabajo.enFrase };
    traer({
      frase: llenar(datos.recado, valores),
      trae: llenar(datos.trae, valores),
      solo: ['avatar', 'ambos'],
    });
  };

  const alAzar = <T>(lista: T[], menos: T) => {
    const otras = lista.filter((x) => x !== menos);
    return otras[Math.floor(Math.random() * otras.length)]!;
  };
  const otroRadio = (radios: HTMLInputElement[]) => {
    alAzar(
      radios,
      radios.find((r) => r.checked)!,
    ).checked = true;
  };

  forma.addEventListener('submit', (e) => e.preventDefault());
  forma.addEventListener('input', (e) => {
    const { name } = e.target as HTMLInputElement;
    if (name === 'nombre') pintar();
    else pintar(name === 'trabajo' ? 'asintiendo' : 'saludando');
  });
  forma.querySelector('[data-otro]')!.addEventListener('click', () => {
    campo.value = alAzar(datos.nombres, campo.value);
    [formas, colores, trabajos].forEach(otroRadio);
    pintar('celebrando');
  });
  // El navegador puede recordar lo que ya se había elegido.
  pintar(undefined, campo.value !== campo.defaultValue);
}
