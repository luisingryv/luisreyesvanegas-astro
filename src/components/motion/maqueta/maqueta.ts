// Maqueta (24 dic 2026): motor isométrico ligero en canvas 2D, sin librerías. Cada escena tiene
// cuadros clave; `t` va de 0 a n-1 y todas las piezas se mueven con resortes. Al señalar una pieza,
// se levanta un poco y dice qué es. Se pausa fuera de la pantalla y, con prefers-reduced-motion,
// salta al estado final. Los textos llegan en las escenas (src/content) y los colores salen de los
// tokens de global.css.

export type Color = 'azul' | 'celeste' | 'blanco' | 'claro' | 'medio' | 'hondo' | 'tenue' | 'noche';
type RGB = [number, number, number];
type Punto = [number, number];

const TOKENS: Record<Color, string> = {
  azul: '--color-blue-500',
  celeste: '--color-cyan-500',
  blanco: '--color-white',
  claro: '--color-blue-300',
  medio: '--color-blue-400',
  hondo: '--color-blue-700',
  tenue: '--color-blue-800',
  noche: '--color-night',
};

const PROPIEDADES = ['x', 'y', 'z', 'w', 'd', 'h', 'r', 'a', 's', 'cr', 'cg', 'cb'] as const;
type Propiedad = (typeof PROPIEDADES)[number];
/** Las que se heredan cuando una pieza aparece o desaparece, para que crezca en su sitio. */
const DE_LUGAR = ['x', 'y', 'z', 'w', 'd', 'r', 'cr', 'cg', 'cb'] as const;
type Estado = Record<Propiedad, number>;
type EstadoVivo = Estado & { v: Partial<Record<Propiedad, number>> };

/** Medidas de una pieza: posición, ancho, fondo, alto, radio, opacidad y solidez (0 = plano). */
interface Medidas {
  x?: number;
  y?: number;
  z?: number;
  w?: number;
  d?: number;
  h?: number;
  r?: number;
  a?: number;
  s?: number;
  c?: Color;
}

export interface Pieza extends Medidas {
  /** Las placas van al fondo y reciben sombra; servidor y datos llevan detalle propio. */
  tipo?: 'placa' | 'servidor' | 'datos';
  /** Qué es, para quien la señala. */
  nombre?: string;
  orden?: number;
  sinSombra?: boolean;
}

export interface Colocada extends Medidas {
  /** Retraso dentro de la transición (0 a 0.35) y altura del salto. */
  ret?: number;
  salto?: number;
}

export interface Linea {
  de: string | Punto;
  a: string | Punto;
  via?: Punto[];
  /** Cuántas líneas paralelas y a qué velocidad corren. */
  n: number;
  v?: number;
  sep?: number;
  c?: Color;
  eje?: 'x' | 'y';
}

export interface Cuadro {
  piezas: Record<string, Colocada>;
  lineas?: Record<string, Linea>;
}

export interface Rotulo {
  en: string;
  texto?: string;
  /** Texto que cambia con el avance. */
  cuenta?: (t: number, pieza: Estado) => string;
  /** Un dibujo en lugar del texto, con su ancho en unidades de la maqueta. */
  dibujo?: () => string;
  tamano?: number;
  lado?: 'bajo' | 'cima';
  alto?: number;
  fuerte?: boolean;
  /** Entre qué valores de t se ve. */
  t?: [number, number];
}

export interface Escena {
  cuadros: Cuadro[];
  /** Centro y acercamiento de la cámara. */
  camara?: [number, number, number];
  rotulos?: Rotulo[];
  /** Nombres propios de esta escena (por pieza o por familia: "gente", "s"). */
  nombres?: Record<string, string>;
}

interface Opciones {
  ancho?: number;
  alto?: number;
  /** Altura del suelo en el lienzo (0 a 1). */
  piso?: number;
  /** Rapidez de los resortes. */
  rapidez?: number;
  alVer?: (maqueta: Maqueta) => void;
  alMover?: (t: number) => void;
}

const COS30 = Math.cos(Math.PI / 6);
const SOMBRA: RGB = [0, 14, 40];
const mezclar = (a: RGB, b: RGB, k: number): RGB => [
  a[0] + (b[0] - a[0]) * k,
  a[1] + (b[1] - a[1]) * k,
  a[2] + (b[2] - a[2]) * k,
];
const css = (c: RGB) => `rgb(${c[0] | 0} ${c[1] | 0} ${c[2] | 0})`;
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const suave = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
export const limitar = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const quieto = matchMedia('(prefers-reduced-motion: reduce)');

let paleta: Record<Color, RGB> | undefined;
/** Colores de los tokens, leídos una sola vez. */
function colores(): Record<Color, RGB> {
  if (paleta) return paleta;
  const estilos = getComputedStyle(document.documentElement);
  const leer = (token: string): RGB => {
    let hex = estilos.getPropertyValue(token).trim().replace('#', '');
    if (hex.length === 3) hex = [...hex].map((c) => c + c).join('');
    const n = parseInt(hex, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  paleta = Object.fromEntries(
    Object.entries(TOKENS).map(([nombre, token]) => [nombre, leer(token)]),
  ) as Record<Color, RGB>;
  return paleta;
}

/** Contorno de una pieza vista desde arriba, con las esquinas redondeadas. */
function contorno(w: number, d: number, radio: number): Punto[] {
  const r = Math.min(radio, w / 2, d / 2);
  const n = r < 0.02 ? 0 : 5;
  const esquinas = [
    [1, 1, 0],
    [-1, 1, 1],
    [-1, -1, 2],
    [1, -1, 3],
  ] as const;
  const puntos: Punto[] = [];
  for (const [sx, sy, q] of esquinas) {
    for (let i = 0; i <= n; i++) {
      if (!n) {
        puntos.push([(sx * w) / 2, (sy * d) / 2]);
        continue;
      }
      const t = ((q + i / n) * Math.PI) / 2;
      puntos.push([sx * (w / 2 - r) + Math.cos(t) * r, sy * (d / 2 - r) + Math.sin(t) * r]);
    }
  }
  return puntos;
}

interface LineaViva {
  def: Linea;
  n: number;
  a: number;
  vn: number;
  va: number;
}
interface Etiqueta {
  rotulo: Rotulo;
  caja: HTMLElement;
  texto: HTMLElement;
  /** Medidas ya calculadas: mitad del ancho, ancho del lienzo y unidad con que se midió. */
  mitad: number;
  conAncho?: number;
  conUnidad?: number;
  dibujo?: string;
}
interface Dibujada {
  id: string;
  pieza: Pieza;
  o: EstadoVivo;
}

export class Maqueta {
  /** Avance actual entre cuadros. */
  t = 0;

  private readonly ctx: CanvasRenderingContext2D;
  private readonly capa: HTMLElement;
  private readonly estado: Record<string, EstadoVivo> = {};
  private readonly lineasVivas: Record<string, LineaViva> = {};
  private camara: { x: number; v: number }[] = [];
  private meta: Record<string, Estado> = {};
  private metaLineas: Record<string, { def: Linea; n: number; a: number }> = {};
  private metaCamara: number[] = [0, 0, 1];
  private etiquetas: Etiqueta[] = [];
  /** Escena cuyos rótulos ya están puestos. */
  private rotulada = -1;
  private readonly pista: HTMLElement;
  private auto: { de: number; a: number; k: number; espera: number; dur: number } | null = null;
  private i = 0;
  private W = 0;
  private H = 0;
  private escala = 1;
  private unidad = 0;
  private fase = 0;
  private ultimo = 0;
  private visible = false;
  private corre = false;
  private sobre: string | null = null;
  private nombreSobre = '';

  /** `capa` es el elemento sobre el lienzo donde van los rótulos. */
  constructor(
    private readonly lienzo: HTMLCanvasElement,
    private readonly piezas: Record<string, Pieza>,
    private readonly escenas: Escena[],
    private readonly op: Opciones = {},
  ) {
    this.capa = lienzo.nextElementSibling as HTMLElement;
    this.ctx = lienzo.getContext('2d')!;
    this.pista = document.createElement('div');
    this.pista.className = 'maqueta-pista';
    this.pista.append(document.createElement('span'));

    new ResizeObserver(() => {
      this.medir();
      this.despertar();
    }).observe(lienzo);
    new IntersectionObserver(
      (entradas) => {
        this.visible = entradas.at(-1)!.isIntersecting;
        if (!this.visible) return;
        this.despertar();
        op.alVer?.(this);
      },
      { threshold: 0.25 },
    ).observe(lienzo);
    const mover = (e: PointerEvent) => {
      const caja = lienzo.getBoundingClientRect();
      this.senalar(e.clientX - caja.left, e.clientY - caja.top);
    };
    lienzo.addEventListener('pointermove', mover);
    lienzo.addEventListener('pointerdown', mover);
    lienzo.addEventListener('pointerleave', () => {
      this.sobre = null;
      this.despertar();
    });
    quieto.addEventListener('change', () => this.despertar());
    this.medir();
    this.poner(0, 0, true);
  }

  medir() {
    const caja = this.lienzo.getBoundingClientRect();
    this.escala = Math.min(devicePixelRatio || 1, 2);
    this.W = caja.width;
    this.H = caja.height;
    this.lienzo.width = Math.round(caja.width * this.escala);
    this.lienzo.height = Math.round(caja.height * this.escala);
  }

  /** Muestra la escena `i` en el avance `t`; con `ya`, sin animar. */
  poner(i: number, t: number, ya = false) {
    this.i = i;
    this.t = t;
    if (this.rotulada !== i) this.rotular();
    this.calcularMeta();
    if (ya || quieto.matches) this.saltar();
    this.despertar();
  }

  /** Avanza solo hasta `a`, después de una espera (en milisegundos). */
  reproducir(a: number, espera = 500, dur = 1500) {
    if (quieto.matches) {
      this.poner(this.i, a, true);
      this.op.alMover?.(a);
      return;
    }
    this.auto = { de: this.t, a, k: 0, espera, dur };
    this.despertar();
  }

  parar() {
    this.auto = null;
  }

  // ─── Estado ───────────────────────────────────────────────

  private definir(id: string, cuadro: Cuadro): Estado {
    const puesta = cuadro.piezas[id];
    const m = { ...this.piezas[id], ...puesta };
    const [cr, cg, cb] = colores()[m.c ?? 'azul'];
    return {
      x: m.x ?? 0,
      y: m.y ?? 0,
      z: m.z ?? 0,
      w: m.w ?? 1,
      d: m.d ?? 1,
      h: puesta ? (m.h ?? 1) : 0,
      r: m.r ?? 0.18,
      a: puesta ? (m.a ?? 1) : 0,
      s: m.s ?? 1,
      cr,
      cg,
      cb,
    };
  }

  private calcularMeta() {
    const escena = this.escenas[this.i]!;
    const n = escena.cuadros.length;
    const k = Math.max(0, Math.min(Math.floor(this.t), n - 2));
    const f = n > 1 ? this.t - k : 0;
    const A = escena.cuadros[k]!;
    const B = escena.cuadros[k + 1] ?? A;
    const ids = Object.keys(this.piezas).filter((id) => A.piezas[id] || B.piezas[id]);
    this.meta = {};
    for (const id of Object.keys(this.piezas)) {
      const a = this.definir(id, A);
      const b = this.definir(id, B);
      const puesta = B.piezas[id];
      const ret = puesta?.ret ?? (ids.indexOf(id) / Math.max(ids.length, 1)) * 0.35;
      const g = suave((f - ret) / (1 - 0.35));
      if (!A.piezas[id] && puesta) for (const q of DE_LUGAR) a[q] = b[q];
      if (A.piezas[id] && !puesta) for (const q of DE_LUGAR) b[q] = a[q];
      const o = {} as Estado;
      for (const q of PROPIEDADES) o[q] = lerp(a[q], b[q], g);
      if (puesta?.salto) o.z += puesta.salto * Math.sin(Math.PI * g);
      this.meta[id] = o;
    }
    const g = suave(f);
    const LA = A.lineas ?? {};
    const LB = B.lineas ?? {};
    this.metaLineas = {};
    for (const id of new Set([
      ...Object.keys(this.lineasVivas),
      ...Object.keys(LA),
      ...Object.keys(LB),
    ])) {
      const a = LA[id];
      const b = LB[id];
      this.metaLineas[id] = {
        def: (b ?? a ?? this.lineasVivas[id]?.def)!,
        n: lerp(a?.n ?? 0, b?.n ?? 0, g),
        a: lerp(a ? 1 : 0, b ? 1 : 0, g),
      };
    }
    this.metaCamara = escena.camara ?? [0, 0, 1];
  }

  private saltar() {
    for (const [id, m] of Object.entries(this.meta)) this.estado[id] = { ...m, v: {} };
    for (const [id, m] of Object.entries(this.metaLineas)) {
      this.lineasVivas[id] = { ...m, vn: 0, va: 0 };
    }
    this.camara = this.metaCamara.map((x) => ({ x, v: 0 }));
  }

  /** Un paso de los resortes; devuelve cuánto falta por moverse. */
  private paso(dt: number): number {
    const om = this.op.rapidez ?? 7.5;
    let movimiento = 0;
    const resorte = (x: number, v: number, meta: number): [number, number] => {
      const v2 = v + (om * om * (meta - x) - 2 * om * v) * dt;
      const x2 = x + v2 * dt;
      movimiento = Math.max(movimiento, Math.abs(v2), Math.abs(meta - x2));
      return [x2, v2];
    };
    for (const [id, m] of Object.entries(this.meta)) {
      const e = this.estado[id]!;
      if (e.a < 0.01 && m.a > 0) {
        for (const q of [...DE_LUGAR, 's'] as const) {
          e[q] = m[q];
          e.v[q] = 0;
        }
      }
      for (const q of PROPIEDADES) {
        const esc = q[0] === 'c' ? 100 : 1;
        const levanta = q === 'z' && id === this.sobre ? 0.35 : 0;
        const [x, v] = resorte(e[q] / esc, (e.v[q] ?? 0) / esc, m[q] / esc + levanta);
        e[q] = x * esc;
        e.v[q] = v * esc;
      }
    }
    for (const [id, m] of Object.entries(this.metaLineas)) {
      const l = (this.lineasVivas[id] ??= { def: m.def, n: 0, a: 0, vn: 0, va: 0 });
      l.def = m.def;
      [l.n, l.vn] = resorte(l.n, l.vn, m.n);
      [l.a, l.va] = resorte(l.a, l.va, m.a);
    }
    this.camara.forEach((c, j) => ([c.x, c.v] = resorte(c.x, c.v, this.metaCamara[j]!)));
    return movimiento;
  }

  private despertar() {
    if (this.corre) return;
    this.corre = true;
    this.ultimo = 0;
    requestAnimationFrame((T) => this.cuadro(T));
  }

  private cuadro(T: number) {
    const dt = this.ultimo ? Math.min((T - this.ultimo) / 1000, 0.034) : 0.016;
    this.ultimo = T;
    const auto = this.auto;
    if (auto) {
      auto.espera -= dt * 1000;
      if (auto.espera <= 0) {
        auto.k = Math.min(1, auto.k + (dt * 1000) / auto.dur);
        this.t = lerp(auto.de, auto.a, auto.k);
        this.calcularMeta();
        this.op.alMover?.(this.t);
        if (auto.k >= 1) this.auto = null;
      }
    }
    let movimiento = 0;
    if (quieto.matches) this.saltar();
    else movimiento = this.paso(dt);
    this.fase += dt;
    this.dibujar();
    const corren = !quieto.matches && Object.values(this.lineasVivas).some((l) => l.a > 0.02);
    if (this.visible && (movimiento > 0.002 || corren || this.auto)) {
      requestAnimationFrame((q) => this.cuadro(q));
    } else {
      this.corre = false;
    }
  }

  // ─── Señalar una pieza ────────────────────────────────────

  private senalar(px: number, py: number) {
    const c = this.ctx;
    const nombres = this.escenas[this.i]!.nombres ?? {};
    const cerca = (id: string) => {
      const o = this.estado[id]!;
      return o.x + o.y + o.z * 2;
    };
    const candidatas = Object.keys(this.piezas)
      .filter((id) => {
        const o = this.estado[id]!;
        return this.piezas[id]!.tipo !== 'placa' && o.a > 0.5 && o.h > 0.1;
      })
      .sort((p, q) => cerca(q) - cerca(p));
    c.setTransform(this.escala, 0, 0, this.escala, 0, 0);
    const tocada = candidatas.find((id) => {
      const o = this.estado[id]!;
      const z = id === this.sobre ? o.z - 0.35 : o.z;
      const [x0, x1, y0, y1] = [o.x - o.w / 2, o.x + o.w / 2, o.y - o.d / 2, o.y + o.d / 2];
      const h = z + o.h;
      this.trazar([
        this.en(x0, y0, h),
        this.en(x1, y0, h),
        this.en(x1, y0, z),
        this.en(x1, y1, z),
        this.en(x0, y1, z),
        this.en(x0, y1, h),
      ]);
      return c.isPointInPath(px * this.escala, py * this.escala);
    });
    const nombre =
      tocada &&
      (nombres[tocada] ?? nombres[tocada.replace(/\d+$/, '')] ?? this.piezas[tocada]!.nombre);
    const id = nombre ? tocada : null;
    if (id === this.sobre) return;
    this.sobre = id;
    this.nombreSobre = nombre ?? '';
    this.lienzo.style.cursor = id ? 'pointer' : '';
    this.despertar();
  }

  private ubicarPista() {
    const o = this.sobre ? this.estado[this.sobre] : undefined;
    this.pista.style.opacity = o ? '1' : '0';
    if (!o) return;
    const texto = this.pista.firstChild!;
    if (texto.textContent !== this.nombreSobre) texto.textContent = this.nombreSobre;
    const [x, y] = this.en(o.x, o.y, o.z + o.h);
    const arriba = y - (o.w + o.d) * 0.25 * this.unidad;
    this.pista.style.transform = `translate(${limitar(x, 70, this.W - 70).toFixed(1)}px,${arriba.toFixed(1)}px)`;
  }

  // ─── Dibujo ───────────────────────────────────────────────

  /** Del suelo de la maqueta al lienzo. */
  private en(x: number, y: number, z = 0): Punto {
    const X = x - this.camara[0]!.x;
    const Y = y - this.camara[1]!.x;
    const u = this.unidad;
    return [
      this.W / 2 + (X - Y) * COS30 * u,
      this.H * (this.op.piso ?? 0.54) + (X + Y) * 0.5 * u - z * u,
    ];
  }

  private trazar(puntos: Punto[]) {
    const c = this.ctx;
    c.beginPath();
    puntos.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    c.closePath();
  }

  private prisma(o: Estado, z0: number, h: number, color: RGB) {
    const c = this.ctx;
    const planta = contorno(o.w, o.d, o.r);
    const N = planta.length;
    const arriba = planta.map((p) => this.en(o.x + p[0], o.y + p[1], z0 + h));
    const abajo = planta.map((p) => this.en(o.x + p[0], o.y + p[1], z0));
    if (o.s > 0.01) {
      c.globalAlpha = o.a * o.s;
      if (h > 0.005) {
        for (let i = 0; i < N; i++) {
          const j = (i + 1) % N;
          const dx = planta[j]![1] - planta[i]![1];
          const dy = planta[i]![0] - planta[j]![0];
          const largo = Math.hypot(dx, dy);
          // Solo las caras que miran a la cámara.
          if (!largo || (dx + dy) / largo <= 0.001) continue;
          const luz = limitar(((dx - dy) / largo + 1) / 2, 0, 1);
          const cara = css(
            mezclar(color, SOMBRA, lerp(0.56, 0.3, luz) * (color[0] > 200 ? 0.62 : 1)),
          );
          this.trazar([arriba[i]!, arriba[j]!, abajo[j]!, abajo[i]!]);
          c.fillStyle = cara;
          c.fill();
          c.strokeStyle = cara;
          c.lineWidth = 0.7;
          c.stroke();
        }
      }
      this.trazar(arriba);
      c.fillStyle = css(color);
      c.fill();
    }
    // Sin solidez se ve el plano: solo las aristas, con línea cortada.
    if (o.s < 0.99) {
      c.globalAlpha = o.a * (1 - o.s);
      c.strokeStyle = css(mezclar(color, colores().blanco, 0.35));
      c.lineWidth = 1.25;
      c.setLineDash([4, 4]);
      this.trazar(arriba);
      c.stroke();
      this.trazar(abajo);
      c.stroke();
      for (const q of [0, 1, 3]) {
        const i = Math.min(Math.round(((q + 0.5) * N) / 4), N - 1);
        c.beginPath();
        c.moveTo(...arriba[i]!);
        c.lineTo(...abajo[i]!);
        c.stroke();
      }
      c.setLineDash([]);
    }
    c.globalAlpha = 1;
  }

  private dibujar() {
    if (!this.W || !this.camara.length) return;
    const c = this.ctx;
    c.setTransform(this.escala, 0, 0, this.escala, 0, 0);
    c.clearRect(0, 0, this.W, this.H);
    this.unidad =
      Math.min(this.W / (this.op.ancho ?? 22), this.H / (this.op.alto ?? 14)) * this.camara[2]!.x;

    const todas: Dibujada[] = Object.entries(this.piezas)
      .map(([id, pieza]) => ({ id, pieza, o: this.estado[id]! }))
      .filter((n) => n.o.a > 0.01);
    const placas = todas
      .filter((n) => n.pieza.tipo === 'placa')
      .sort((p, q) => p.o.z - q.o.z || p.o.x + p.o.y - q.o.x - q.o.y);
    const resto = todas.filter((n) => n.pieza.tipo !== 'placa');
    const altas = placas.filter((n) => n.o.z >= 0.6);
    const porFondo = (p: Dibujada, q: Dibujada) =>
      (p.pieza.orden ?? 0) - (q.pieza.orden ?? 0) ||
      p.o.x + p.o.y - (q.o.x + q.o.y) ||
      p.o.z - q.o.z;
    const encima = (n: Dibujada) => altas.some((p) => n.o.z >= p.o.z - 0.1);

    for (const p of placas) if (p.o.z < 0.6) this.placa(p, resto);
    this.dibujarLineas();
    resto
      .filter((n) => !encima(n))
      .sort(porFondo)
      .forEach((n) => this.pieza(n));
    for (const p of altas) this.placa(p, resto);
    resto
      .filter(encima)
      .sort(porFondo)
      .forEach((n) => this.pieza(n));
    this.ubicarEtiquetas();
    this.ubicarPista();
  }

  /** Una placa con las sombras de las piezas que tiene encima. */
  private placa({ o }: Dibujada, resto: Dibujada[]) {
    const c = this.ctx;
    const color: RGB = [o.cr, o.cg, o.cb];
    this.prisma(o, o.z - o.h, o.h, color);
    c.save();
    this.trazar(contorno(o.w, o.d, o.r).map((p) => this.en(o.x + p[0], o.y + p[1], o.z)));
    c.clip();
    c.fillStyle = css(mezclar(color, SOMBRA, color[0] > 200 ? 0.13 : 0.5));
    for (const { o: m, pieza } of resto) {
      if (m.z < o.z - 0.1 || m.s < 0.5 || pieza.sinSombra) continue;
      const alto = m.z - o.z;
      const l0 = alto * 0.5;
      const l1 = (alto + m.h) * 0.5;
      const planta = contorno(m.w, m.d, m.r);
      const N = planta.length;
      const sombra = (p: Punto, l: number) => this.en(m.x + p[0] + l, m.y + p[1] - l * 0.35, o.z);
      const camino = (puntos: Punto[]) => {
        puntos.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
        c.closePath();
      };
      c.globalAlpha = o.a * o.s * m.a;
      c.beginPath();
      for (let i = 0; i < N; i++) {
        const p = planta[i]!;
        const q = planta[(i + 1) % N]!;
        const z = [sombra(p, l0), sombra(q, l0), sombra(q, l1), sombra(p, l1)] as const;
        const area =
          (z[1][0] - z[0][0]) * (z[3][1] - z[0][1]) - (z[1][1] - z[0][1]) * (z[3][0] - z[0][0]);
        camino(area < 0 ? [...z].reverse() : [...z]);
      }
      camino(planta.map((p) => sombra(p, l1)));
      c.fill('nonzero');
    }
    c.restore();
    c.globalAlpha = 1;
  }

  private pieza({ pieza, o }: Dibujada) {
    const c = this.ctx;
    const color: RGB = [o.cr, o.cg, o.cb];
    if (pieza.tipo === 'datos') {
      const discos = 3;
      const hueco = 0.12;
      const h = Math.max(0, (o.h - hueco * (discos - 1)) / discos);
      if (o.h <= 0.05) return;
      for (let i = 0; i < discos; i++) {
        const tono = i === discos - 1 ? color : mezclar(color, colores().azul, 0.12);
        this.prisma(o, o.z + i * (h + hueco), h, tono);
      }
      return;
    }
    this.prisma(o, o.z, o.h, color);
    if (pieza.tipo !== 'servidor' || o.h <= 0.4 || o.s <= 0.4) return;
    // Ranuras y luces del frente.
    c.globalAlpha = o.a * o.s;
    c.lineCap = 'round';
    c.lineWidth = Math.max(1, this.unidad * 0.055);
    const y = o.y + o.d / 2;
    const m = o.w / 2 - o.r - 0.02;
    for (let i = 1; i <= Math.floor(o.h / 0.32); i++) {
      const z = o.z + o.h - i * 0.3;
      if (z < o.z + 0.14) break;
      c.strokeStyle = css(mezclar(color, SOMBRA, 0.15));
      c.beginPath();
      c.moveTo(...this.en(o.x - m, y, z));
      c.lineTo(...this.en(o.x + m * 0.35, y, z));
      c.stroke();
      c.fillStyle = css(colores().celeste);
      c.beginPath();
      const luz = this.en(o.x + m * 0.85, y, z);
      c.arc(luz[0], luz[1], Math.max(1, this.unidad * 0.045), 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  }

  private recorrido(l: Linea): Punto[] {
    const punto = (q: string | Punto): Punto =>
      typeof q === 'string' ? [this.estado[q]!.x, this.estado[q]!.y] : q;
    const A = punto(l.de);
    const B = punto(l.a);
    if (l.via) return [A, ...l.via, B];
    if (Math.abs(A[0] - B[0]) < 0.05 || Math.abs(A[1] - B[1]) < 0.05) return [A, B];
    return l.eje === 'x' ? [A, [B[0], A[1]], B] : [A, [A[0], B[1]], B];
  }

  private dibujarLineas() {
    const c = this.ctx;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    for (const l of Object.values(this.lineasVivas)) {
      if (l.a < 0.01) continue;
      const puntos = this.recorrido(l.def);
      const n = Math.max(1, Math.ceil(l.n - 0.02));
      const sep = l.def.sep ?? 0.2;
      for (let i = 0; i < n; i++) {
        const fuerza = limitar(l.n - i, 0, 1);
        const lado = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * sep;
        const camino = puntos.map((p, j) => {
          const antes = puntos[Math.max(j - 1, 0)]!;
          const despues = puntos[Math.min(j + 1, puntos.length - 1)]!;
          const cambia = (eje: 0 | 1) =>
            Math.abs(p[eje] - antes[eje]) > 0.05 || Math.abs(despues[eje] - p[eje]) > 0.05;
          return this.en(p[0] + (cambia(1) ? lado : 0), p[1] + (cambia(0) ? lado : 0));
        });
        c.beginPath();
        camino.forEach((p, j) => (j ? c.lineTo(...p) : c.moveTo(...p)));
        c.globalAlpha = l.a * fuerza * 0.3;
        c.strokeStyle = css(colores()[l.def.c ?? 'celeste']);
        c.lineWidth = Math.max(1, this.unidad * 0.035);
        c.stroke();
        // Los puntos que corren.
        const paso = Math.max(9, this.unidad * 0.42);
        c.setLineDash([0.01, paso]);
        c.lineDashOffset = -(this.fase * this.unidad * (l.def.v ?? 1.5) + i * paso * 0.37);
        c.globalAlpha = l.a * fuerza;
        c.lineWidth = Math.max(2.4, this.unidad * 0.11);
        c.stroke();
        c.setLineDash([]);
      }
    }
    c.globalAlpha = 1;
  }

  // ─── Rótulos (HTML sobre el lienzo) ───────────────────────

  private rotular() {
    this.rotulada = this.i;
    this.capa.textContent = '';
    this.etiquetas = (this.escenas[this.i]!.rotulos ?? []).map((rotulo) => {
      const caja = document.createElement('div');
      caja.className = 'maqueta-rotulo';
      if (rotulo.fuerte) caja.dataset.fuerte = '';
      caja.dataset.lado = rotulo.dibujo ? 'figura' : (rotulo.lado ?? 'pieza');
      const texto = document.createElement('span');
      caja.append(texto);
      this.capa.append(caja);
      return { rotulo, caja, texto, mitad: 0 };
    });
    this.capa.append(this.pista);
  }

  private ubicarEtiquetas() {
    for (const e of this.etiquetas) {
      const { rotulo: r, caja } = e;
      const o = this.estado[r.en]!;
      if (r.dibujo) {
        const dibujo = r.dibujo();
        if (e.dibujo !== dibujo || e.conUnidad !== this.unidad) {
          e.texto.innerHTML = e.dibujo = dibujo;
          (e.texto.firstElementChild as SVGElement).style.width =
            `${this.unidad * (r.tamano ?? 1)}px`;
          e.conUnidad = this.unidad;
        }
      } else {
        const texto = r.cuenta ? r.cuenta(this.t, o) : (r.texto ?? '');
        if (e.texto.textContent !== texto || !e.mitad || e.conAncho !== this.W) {
          e.texto.textContent = texto;
          e.mitad = e.texto.offsetWidth / 2 + 8;
          e.conAncho = this.W;
        }
      }
      let [x, y] =
        r.lado === 'bajo'
          ? this.en(o.x + o.w / 2 - o.r * 0.3, o.y + o.d / 2 - o.r * 0.3, o.z - 0.3)
          : r.lado === 'cima'
            ? this.en(o.x - o.w / 2, o.y - o.d / 2, o.z + (r.alto ?? 1.9))
            : this.en(o.x, o.y, o.z + o.h);
      if (!r.lado && !r.dibujo) y -= (o.w + o.d) * 0.25 * this.unidad * 0.9;
      const ve = r.t
        ? suave((this.t - r.t[0]) / 0.18 + 1) * suave((r.t[1] - this.t) / 0.18 + 1)
        : 1;
      x = limitar(x, e.mitad, Math.max(e.mitad, this.W - e.mitad));
      y = r.lado === 'bajo' ? Math.min(y, this.H - 30) : Math.max(y, 36);
      caja.style.opacity = String(limitar(ve, 0, 1) * limitar(o.a, 0, 1));
      caja.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    }
  }
}
