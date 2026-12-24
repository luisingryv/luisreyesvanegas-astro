// El avatar que acompaña cada página (24 dic 2026): una sola figura en 3D. Vive en el atajo de
// contacto, saluda al entrar y, cuando se ve un puesto de la página (data-puesto), salta a él.
// Three.js se descarga cuando la página ya cargó y el navegador está libre, para no retrasar el
// contenido. Sin WebGL, con ahorro de datos o con movimiento reducido (si la página no tiene más
// puestos que el atajo), se quedan los dibujos planos.
import type { Avatar } from './figura';
import type { NombreColor, NombreForma } from './formas';
import type { NombreGesto } from './gestos';
import type { EstadoAvatar } from './pose';
import { hayWebGL, prefersReducedMotion } from '../motion';

export interface Aspecto {
  forma: NombreForma;
  color: NombreColor;
  /** Nombre accesible del botón que lleva la figura. */
  etiqueta: string;
}

const MEI = { forma: 'estrella', color: 'azul' } as const;
/** Al llegar a estos puestos, saluda. */
const SALUDA_EN = ['hero', 'crea', 'contacto', 'puente'];
/** Su lugar en el atajo de contacto, cuando no hay otro puesto a la vista. */
export const ATAJO = 'atajo';

export class Acompanante {
  /** Puesto actual ("hero", "trabaja"…). */
  en: string | null = null;
  /** Avatar que armó la persona, para los puestos con data-propio. */
  propio: Aspecto | null = null;
  alLlegar?: (puesto: string) => void;
  alTocar?: (puesto: string | null) => void;
  /** Nombre accesible de Mei cuando es ella la que está. */
  etiquetaMei = 'Mei';

  private avatar: Avatar | null = null;
  private puesto: HTMLElement | null = null;
  private readonly atajo = document.querySelector<HTMLElement>(`[data-puesto="${ATAJO}"]`);
  private readonly puestos = [
    ...document.querySelectorAll<HTMLElement>(`[data-puesto]:not([data-puesto="${ATAJO}"])`),
  ];
  private pendiente = false;

  constructor() {
    const conexion = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const soloAtajo = this.puestos.length === 0;
    if (conexion?.saveData || (soloAtajo && (!this.atajo || prefersReducedMotion()))) return;
    const cargar = () => {
      if (hayWebGL()) void this.cargar();
    };
    const libre = () =>
      'requestIdleCallback' in window
        ? requestIdleCallback(cargar, { timeout: 1500 })
        : setTimeout(cargar, 200);
    if (document.readyState === 'complete') libre();
    else addEventListener('load', libre, { once: true });
  }

  estado(estado: EstadoAvatar | null) {
    this.avatar?.estado(estado);
  }

  hacer(gesto: NombreGesto) {
    this.avatar?.hacer(gesto);
  }

  /** Vuelve a poner el avatar que armó la persona, si está en uno de sus puestos. */
  vestir() {
    if (this.puesto) this.ponerAspecto(this.puesto);
  }

  private async cargar() {
    try {
      const { Avatar } = await import('./figura');
      this.avatar = new Avatar();
    } catch {
      return;
    }
    this.avatar.caja.addEventListener('click', () => this.alTocar?.(this.en));
    const pedir = () => {
      if (this.pendiente) return;
      this.pendiente = true;
      requestAnimationFrame(() => {
        this.pendiente = false;
        this.ubicar();
      });
    };
    addEventListener('scroll', pedir, { passive: true });
    addEventListener('resize', pedir);
    // Antes de ubicarla: los puestos esconden su dibujo plano cuando la figura ya existe.
    document.documentElement.dataset.avatar3d = '';
    this.ubicar();
  }

  /** En el atajo, el botón es el del atajo: la figura solo se ve. Al entrar, sube con un salto. */
  private enElAtajo(si: boolean, entrando: boolean) {
    const avatar = this.avatar;
    if (!avatar) return;
    avatar.calma = si;
    avatar.caja.tabIndex = si ? -1 : 0;
    if (si) avatar.caja.setAttribute('aria-hidden', 'true');
    else avatar.caja.removeAttribute('aria-hidden');
    if (!si || !entrando || prefersReducedMotion()) return;
    avatar.caja.animate(
      [
        { transform: 'translateY(60%) scale(0.3)', opacity: 0 },
        { transform: 'translateY(-22%) scale(1.06)', opacity: 1, offset: 0.5 },
        { transform: 'none' },
      ],
      { duration: 900, easing: 'cubic-bezier(.22,1,.36,1)' },
    );
  }

  private ponerAspecto(puesto: HTMLElement) {
    const suyo = 'propio' in puesto.dataset ? this.propio : null;
    const { forma, color } = suyo ?? MEI;
    this.avatar?.ser(forma, color);
    this.avatar?.caja.setAttribute('aria-label', suyo?.etiqueta ?? this.etiquetaMei);
  }

  private ubicar() {
    const medio = innerHeight * 0.52;
    let mejor: HTMLElement | null = null;
    let distancia = Infinity;
    let actual = Infinity;
    let sigueALaVista = false;
    for (const p of this.puestos) {
      const r = p.getBoundingClientRect();
      if (!r.width) continue;
      const aLaVista = Math.min(innerHeight, r.bottom) - Math.max(0, r.top);
      const d = Math.abs(r.top + r.height / 2 - medio);
      if (p === this.puesto) {
        actual = d;
        sigueALaVista = aLaVista > r.height * 0.12;
      }
      if (aLaVista > r.height * 0.4 && d < distancia) {
        distancia = d;
        mejor = p;
      }
    }
    if (!mejor && !sigueALaVista) mejor = this.atajo;
    // No salta de un puesto a otro si el actual sigue casi igual de cerca.
    const cercaTodavia = distancia > actual * 0.8 && actual < innerHeight * 0.4;
    if (!mejor || mejor === this.puesto || cercaTodavia) return;

    const llego = mejor;
    const nombre = llego.dataset.puesto!;
    const primera = !this.puesto;
    this.puesto = llego;
    this.en = nombre;
    this.avatar?.irA(llego);
    this.enElAtajo(nombre === ATAJO, primera);
    this.estado(null);
    this.ponerAspecto(llego);
    if (primera || SALUDA_EN.includes(nombre)) {
      setTimeout(() => this.puesto === llego && this.hacer('saludando'), 500);
    }
    this.alLlegar?.(nombre);
  }
}

let unico: Acompanante | undefined;

/** La figura de la página: el atajo y cada página comparten la misma. */
export const acompanante = () => (unico ??= new Acompanante());
