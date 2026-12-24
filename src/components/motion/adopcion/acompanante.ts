// El avatar que acompaña la página (24 dic 2026): una sola figura en 3D que ocupa el puesto
// (data-puesto) más cercano al centro de la pantalla. Three.js se descarga cuando el primer puesto
// se acerca y el navegador está libre, para no retrasar el contenido. Si no hay WebGL, se quedan
// los dibujos planos.
import type { Avatar } from '../avatar/figura';
import type { NombreColor, NombreForma } from '../avatar/formas';
import type { NombreGesto } from '../avatar/gestos';
import type { EstadoAvatar } from '../avatar/pose';

export interface Aspecto {
  forma: NombreForma;
  color: NombreColor;
  /** Nombre accesible del botón que lleva la figura. */
  etiqueta: string;
}

const MEI = { forma: 'estrella', color: 'azul' } as const;
/** Al llegar a estos puestos, saluda. */
const SALUDA_EN = ['hero', 'crea', 'contacto', 'puente'];

export class Acompanante {
  /** Puesto actual ("hero", "trabaja"…). */
  en: string | null = null;
  /** Avatar que armó la persona, para los puestos con data-propio. */
  propio: Aspecto | null = null;
  alLlegar?: (puesto: string) => void;
  alTocar?: (puesto: string | null) => void;

  private avatar: Avatar | null = null;
  private puesto: HTMLElement | null = null;
  private readonly puestos = [...document.querySelectorAll<HTMLElement>('[data-puesto]')];
  private pendiente = false;

  /** `etiquetaMei`: nombre accesible de Mei cuando es ella la que está. */
  constructor(private readonly etiquetaMei: string) {
    if (this.puestos.length === 0) return;
    const ojo = new IntersectionObserver(
      (entradas) => {
        if (!entradas.some((e) => e.isIntersecting)) return;
        ojo.disconnect();
        const cargar = () => void this.cargar();
        const libre = () =>
          'requestIdleCallback' in window
            ? requestIdleCallback(cargar, { timeout: 1500 })
            : setTimeout(cargar, 200);
        if (document.readyState === 'complete') libre();
        else addEventListener('load', libre, { once: true });
      },
      { rootMargin: '400px 0px' },
    );
    this.puestos.forEach((p) => ojo.observe(p));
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
      const { Avatar } = await import('../avatar/figura');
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
    this.ubicar();
    document.documentElement.dataset.avatar3d = '';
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
    for (const p of this.puestos) {
      const r = p.getBoundingClientRect();
      if (!r.width) continue;
      const aLaVista = Math.min(innerHeight, r.bottom) - Math.max(0, r.top);
      const d = Math.abs(r.top + r.height / 2 - medio);
      if (p === this.puesto) actual = d;
      if (aLaVista > r.height * 0.4 && d < distancia) {
        distancia = d;
        mejor = p;
      }
    }
    if (!mejor && !this.puesto) mejor = this.puestos.find((p) => p.offsetWidth > 0) ?? null;
    // No salta de un puesto a otro si el actual sigue casi igual de cerca.
    const cercaTodavia = distancia > actual * 0.8 && actual < innerHeight * 0.4;
    if (!mejor || mejor === this.puesto || cercaTodavia) return;

    const llego = mejor;
    const nombre = llego.dataset.puesto!;
    this.puesto = llego;
    this.en = nombre;
    this.avatar?.irA(llego);
    this.estado(null);
    this.ponerAspecto(llego);
    if (SALUDA_EN.includes(nombre)) {
      setTimeout(() => this.puesto === llego && this.hacer('saludando'), 500);
    }
    this.alLlegar?.(nombre);
  }
}
