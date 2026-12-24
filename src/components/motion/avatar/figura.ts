// El avatar en 3D (24 dic 2026): una sola figura que acompaña la página y pasa de una forma y un
// color a otros sin cortes. Three.js se descarga con este archivo, que la página pide cuando el
// primer puesto entra en pantalla. Se pausa fuera de la vista; con prefers-reduced-motion queda
// quieta y solo parpadea.
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OrthographicCamera,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  WebGLRenderer,
  type Material,
} from 'three';
import { COLORES, FORMAS, rad, TAU, type NombreColor, type NombreForma } from './formas';
import { aplicarGesto, type NombreGesto } from './gestos';
import { BRILLO_BASE, calcularPose, siguientePose, type EstadoAvatar, type Pose } from './pose';

const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ─── Volumen: el contorno inflado, con el frente casi plano para la cara ───
const NT = 160;
const NF = 40;
const GROSOR = 0.3;
const CARA = { rx: 0.36, ry: 0.3, y: 0.05 };
const ANILLOS_CARA = 12;
const LADOS_CARA = 64;
const perfil = (c: number) => Math.sign(c) * Math.abs(c) ** 0.55;

const TABLAS = Object.fromEntries(
  Object.entries(FORMAS).map(([nombre, forma]) => [
    nombre,
    Float32Array.from({ length: NT }, (_, i) => forma.radio((i / NT) * TAU)),
  ]),
) as Record<NombreForma, Float32Array>;

function indicesCuerpo(): number[] {
  const v = (j: number, i: number) => (j === 0 ? 0 : j === NF ? 1 : 2 + (j - 1) * NT + (i % NT));
  const out: number[] = [];
  for (let j = 0; j < NF; j++) {
    for (let i = 0; i < NT; i++) {
      const [a, b, c, d] = [v(j, i), v(j + 1, i), v(j, i + 1), v(j + 1, i + 1)];
      if (j) out.push(a, b, c);
      if (j < NF - 1) out.push(c, b, d);
    }
  }
  return out;
}

function indicesCara(): number[] {
  const v = (a: number, s: number) => (a ? 1 + (a - 1) * LADOS_CARA + (s % LADOS_CARA) : 0);
  const out: number[] = [];
  for (let s = 0; s < LADOS_CARA; s++) {
    out.push(0, v(1, s), v(1, s + 1));
    for (let a = 1; a < ANILLOS_CARA; a++) {
      out.push(v(a, s), v(a + 1, s), v(a, s + 1), v(a, s + 1), v(a + 1, s), v(a + 1, s + 1));
    }
  }
  return out;
}

function moldearCuerpo(pos: Float32Array, radios: Float32Array) {
  pos.set([0, 0, GROSOR, 0, 0, -GROSOR]);
  let k = 6;
  for (let j = 1; j < NF; j++) {
    const f = (j / NF) * Math.PI;
    const s = Math.sin(f);
    const z = GROSOR * perfil(Math.cos(f));
    for (let i = 0; i < NT; i++) {
      const t = (i / NT) * TAU;
      const r = s * radios[i]!;
      pos[k++] = r * Math.cos(t);
      pos[k++] = r * Math.sin(t);
      pos[k++] = z;
    }
  }
}

/** Altura del frente en un punto, para apoyar la cara sobre el cuerpo. */
function frente(x: number, y: number, radios: Float32Array): number {
  const q = (((Math.atan2(y, x) + TAU) % TAU) / TAU) * NT;
  const i = Math.floor(q);
  const r = lerp(radios[i % NT]!, radios[(i + 1) % NT]!, q - i);
  return GROSOR * perfil(Math.sqrt(1 - Math.min(1, Math.hypot(x, y) / r) ** 2));
}

function moldearCara(pos: Float32Array, radios: Float32Array) {
  pos.set([0, CARA.y, frente(0, CARA.y, radios) + 0.004]);
  let k = 3;
  for (let a = 1; a <= ANILLOS_CARA; a++) {
    for (let s = 0; s < LADOS_CARA; s++) {
      const t = (s / LADOS_CARA) * TAU;
      const f = a / ANILLOS_CARA;
      const x = f * CARA.rx * Math.cos(t);
      const y = CARA.y + f * CARA.ry * Math.sin(t);
      pos[k++] = x;
      pos[k++] = y;
      pos[k++] = frente(x, y, radios) + 0.004;
    }
  }
}

function malla(puntos: number, indices: number[]) {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(puntos * 3), 3));
  g.setIndex(indices);
  return g;
}

/** Las puntas se doblan en la tarjeta gráfica, cada una alrededor de su base. */
const DOBLAR = /* glsl */ `
uniform float uPuntas[5]; uniform float uCentros[5]; uniform float uFuerza[5]; uniform float uAncho;
vec2 rotar(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
vec3 doblar(vec3 p, inout vec3 n) {
  float ang = atan(p.y, p.x), radial = smoothstep(.42, 1., length(p.xy));
  for (int i = 0; i < 5; i++) {
    float signo = (i == 1 || i == 3) ? -1. : 1.;
    float d = abs(mod(ang - uCentros[i] + 3.1415927, 6.2831853) - 3.1415927);
    float a = uPuntas[i] * uFuerza[i] * signo * (1. - smoothstep(.56 * uAncho, uAncho, d)) * radial;
    vec2 base = .42 * vec2(cos(uCentros[i]), sin(uCentros[i]));
    p.xy = base + rotar(p.xy - base, a); n.xy = rotar(n.xy, a);
  }
  return p;
}`;

interface Ojo {
  grupo: Group;
  abierto: Group;
  feliz: Mesh;
}

function crearOjo(tinta: Material, luz: Material): Ojo {
  const abierto = new Group();
  const bola = (
    material: Material,
    escala: [number, number, number],
    lugar: [number, number, number],
  ) => {
    const b = new Mesh(new SphereGeometry(1, 28, 14), material);
    b.scale.set(...escala);
    b.position.set(...lugar);
    return b;
  };
  abierto.add(
    bola(tinta, [0.075, 0.13, 0.02], [0, 0, 0]),
    bola(luz, [0.028, 0.036, 0.01], [0.022, 0.05, 0.02]),
    bola(luz, [0.012, 0.014, 0.01], [-0.024, -0.06, 0.02]),
  );
  const feliz = new Mesh(new TorusGeometry(0.062, 0.017, 8, 28, Math.PI), tinta);
  feliz.scale.z = 0.4;
  feliz.position.y = -0.02;
  feliz.visible = false;
  const grupo = new Group();
  grupo.add(abierto, feliz);
  return { grupo, abierto, feliz };
}

/** Desde dónde viene la figura mientras cambia de forma o de color. */
interface Muda {
  t: number;
  radios: Float32Array;
  centros: number[];
  fuerza: number[];
  ancho: number;
  cuerpo: Color;
  brillo: Color;
  sombra: Color;
  ojos: Color;
}

export class Avatar {
  /** Botón que lleva la figura: se mueve de un puesto a otro de la página. */
  readonly caja = document.createElement('button');
  forma: NombreForma = 'estrella';
  color: NombreColor = 'azul';
  /** En reposo se queda quieta a los pocos segundos y solo parpadea (atajo de contacto). */
  calma = false;

  private readonly lienzo = document.createElement('canvas');
  private readonly puntos = document.createElement('span');
  private readonly gl: WebGLRenderer;
  private readonly escena = new Scene();
  private readonly camara = new OrthographicCamera(-1.3, 1.3, 1.3, -1.3, 0.1, 10);
  private readonly uniformes = {
    uPuntas: { value: [0, 0, 0, 0, 0] },
    uCentros: { value: FORMAS.estrella.puntas.map(rad) },
    uFuerza: { value: [...FORMAS.estrella.fuerza] as number[] },
    uAncho: { value: FORMAS.estrella.ancho as number },
  };
  private readonly mCuerpo = new MeshStandardMaterial({
    roughness: 0.38,
    metalness: 0,
    emissiveIntensity: BRILLO_BASE,
  });
  private readonly mOjos = new MeshBasicMaterial();
  private readonly gCuerpo = malla(2 + (NF - 1) * NT, indicesCuerpo());
  private readonly gCara = malla(1 + ANILLOS_CARA * LADOS_CARA, indicesCara());
  private readonly ojos = new Group();
  private readonly pares: Ojo[];
  private readonly raiz = new Group();
  private readonly cielo = new HemisphereLight('white', 'white', 2.2);
  private readonly radios = Float32Array.from(TABLAS.estrella);

  private estadoActual: EstadoAvatar | null = null;
  private gesto: { nombre: NombreGesto; desde: number } | null = null;
  private muda: Muda | null = null;
  private pose: Pose | null = null;
  private t = 0;
  /** Último momento en que hizo un gesto o miró a la persona. */
  private activa = 0;
  private lado = 0;
  /** Resumen de lo último que se dibujó: si no cambia, no se vuelve a dibujar. */
  private firma = '';
  private mira = { x: 0, y: 0, hasta: 0 };
  private visible = false;
  private corre = false;

  /** Lanza un error si el navegador no tiene WebGL: la página se queda con el dibujo plano. */
  constructor() {
    this.gl = new WebGLRenderer({
      canvas: this.lienzo,
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    });
    this.gl.outputColorSpace = SRGBColorSpace;
    this.gl.setClearColor(0, 0);
    this.camara.position.z = 5;
    this.mCuerpo.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.uniformes);
      s.vertexShader = s.vertexShader
        .replace('#include <common>', `#include <common>\n${DOBLAR}`)
        .replace(
          '#include <beginnormal_vertex>',
          '#include <beginnormal_vertex>\nvec3 doblada = doblar(position, objectNormal);',
        )
        .replace('#include <begin_vertex>', 'vec3 transformed = doblada;');
    };
    const mCara = new MeshStandardMaterial({
      color: 'white',
      roughness: 0.55,
      emissive: 'white',
      emissiveIntensity: 0.25,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    const luz = new MeshBasicMaterial({ color: 'white' });
    this.pares = [-0.135, 0.135].map((x) => {
      const ojo = crearOjo(this.mOjos, luz);
      ojo.grupo.position.x = x;
      this.ojos.add(ojo.grupo);
      return ojo;
    });
    const cuerpo = new Mesh(this.gCuerpo, this.mCuerpo);
    cuerpo.frustumCulled = false;
    this.raiz.position.y = -0.05;
    this.raiz.add(cuerpo, new Mesh(this.gCara, mCara), this.ojos);
    const sol = new DirectionalLight('white', 1.9);
    sol.position.set(-1.5, 2.5, 3);
    this.escena.add(this.raiz, this.cielo, sol);
    this.lienzo.addEventListener('webglcontextrestored', () => (this.firma = ''));

    this.caja.type = 'button';
    this.caja.className = 'avatar';
    this.puntos.className = 'avatar-puntos';
    this.puntos.innerHTML = '<i></i><i></i><i></i>';
    this.caja.append(this.lienzo, this.puntos);
    const mirar = (e: PointerEvent) => this.mirar(e.clientX, e.clientY);
    addEventListener('pointermove', mirar, { passive: true });
    addEventListener('pointerdown', mirar, { passive: true });
    new IntersectionObserver((entradas) => {
      this.visible = entradas.at(-1)!.isIntersecting;
      if (this.visible) this.arrancar();
    }).observe(this.caja);
    new ResizeObserver(() => this.medir()).observe(this.caja);
    this.vestir();
  }

  /** Cambia de forma y de color. */
  ser(forma: NombreForma, color: NombreColor) {
    if (forma === this.forma && color === this.color) return;
    this.forma = forma;
    this.color = color;
    if (quieto.matches) {
      this.muda = null;
      this.vestir();
      return;
    }
    this.muda = {
      t: 0,
      radios: Float32Array.from(this.radios),
      centros: [...this.uniformes.uCentros.value],
      fuerza: [...this.uniformes.uFuerza.value],
      ancho: this.uniformes.uAncho.value,
      cuerpo: this.mCuerpo.color.clone(),
      brillo: this.mCuerpo.emissive.clone(),
      sombra: this.cielo.groundColor.clone(),
      ojos: this.mOjos.color.clone(),
    };
  }

  /** Lo que está haciendo mientras conversa; null, en reposo. */
  estado(estado: EstadoAvatar | null) {
    this.estadoActual = estado;
    this.puntos.toggleAttribute('data-pensando', estado === 'pensando');
  }

  hacer(nombre: NombreGesto) {
    this.gesto = { nombre, desde: this.t };
    if (nombre === 'celebrando') setTimeout(() => this.chispas(), 550);
  }

  /** Pasa de un puesto a otro de la página con un salto suave. */
  irA(puesto: HTMLElement) {
    if (this.caja.parentNode === puesto) return;
    const antes = this.caja.isConnected ? this.caja.getBoundingClientRect() : null;
    puesto.append(this.caja);
    this.medir();
    if (!antes?.width || quieto.matches) return;
    const ahora = this.caja.getBoundingClientRect();
    const y0 = limitar(antes.top, -antes.height, innerHeight);
    const dx = antes.left + antes.width / 2 - ahora.left - ahora.width / 2;
    const dy = y0 + antes.height / 2 - ahora.top - ahora.height / 2;
    const escala = antes.width / ahora.width;
    this.caja.animate(
      [
        { transform: `translate(${dx}px,${dy}px) scale(${escala})` },
        {
          transform: `translate(${dx * 0.45}px,${dy * 0.45 - 40}px) scale(${lerp(escala, 1, 0.55)})`,
          offset: 0.45,
        },
        { transform: 'none' },
      ],
      { duration: 850, easing: 'cubic-bezier(.45,.05,.25,1)' },
    );
  }

  /** Pone la forma y los colores; `k` es el avance del cambio (1, terminado). */
  private vestir(k = 1) {
    const m = this.muda;
    const forma = FORMAS[this.forma];
    const color = COLORES[this.color];
    const hacia = TABLAS[this.forma];
    const entre = (de: number | undefined, a: number) => (de === undefined ? a : lerp(de, a, k));
    for (let i = 0; i < NT; i++) this.radios[i] = entre(m?.radios[i], hacia[i]!);

    moldearCuerpo(this.gCuerpo.attributes.position!.array as Float32Array, this.radios);
    moldearCara(this.gCara.attributes.position!.array as Float32Array, this.radios);
    for (const g of [this.gCuerpo, this.gCara]) {
      g.attributes.position!.needsUpdate = true;
      g.computeVertexNormals();
    }
    const y = CARA.y + 0.015;
    this.ojos.position.set(0, y, frente(0, y, this.radios) + 0.012);

    const u = this.uniformes;
    u.uCentros.value = forma.puntas.map((g, i) => entre(m?.centros[i], rad(g)));
    u.uFuerza.value = forma.fuerza.map((f, i) => entre(m?.fuerza[i], f));
    u.uAncho.value = entre(m?.ancho, forma.ancho);
    const tinte = (destino: Color, de: Color | undefined, a: string) => {
      destino.set(a);
      if (de && k < 1) destino.lerp(de, 1 - k);
    };
    tinte(this.mCuerpo.color, m?.cuerpo, color.cuerpo);
    tinte(this.mCuerpo.emissive, m?.brillo, color.brillo);
    tinte(this.cielo.groundColor, m?.sombra, color.sombra);
    tinte(this.mOjos.color, m?.ojos, color.ojos);
    this.firma = '';
  }

  private chispas() {
    if (quieto.matches || !this.visible) return;
    const centro = 'translate(-50%,-50%)';
    for (let i = 0; i < 9; i++) {
      const chispa = document.createElement('i');
      chispa.className = 'avatar-chispa';
      this.caja.append(chispa);
      const a = (i / 9) * TAU + 0.3;
      const r = 38 + (i % 3) * 9;
      chispa.animate(
        [
          { transform: `${centro} scale(0)`, left: '50%', top: '45%' },
          {
            transform: `${centro} scale(1) rotate(60deg)`,
            left: `${50 + r * 0.8 * Math.cos(a)}%`,
            top: `${45 - r * 0.8 * Math.sin(a)}%`,
            offset: 0.5,
          },
          {
            transform: `${centro} scale(0) rotate(120deg)`,
            left: `${50 + r * Math.cos(a)}%`,
            top: `${49 - r * Math.sin(a)}%`,
          },
        ],
        { duration: 1300 + i * 40, easing: 'cubic-bezier(.22,.8,.24,1)' },
      ).onfinish = () => chispa.remove();
    }
  }

  private mirar(x: number, y: number) {
    if (!this.visible) return;
    const r = this.caja.getBoundingClientRect();
    const largo = Math.max(r.width, 260);
    this.mira = {
      x: limitar((x - r.left - r.width / 2) / largo, -1, 1),
      y: limitar(-(y - r.top - r.height / 2) / largo, -1, 1),
      hasta: this.t + 3.5,
    };
  }

  private medir() {
    const n = this.caja.clientWidth;
    if (!n || n === this.lado) return;
    this.lado = n;
    this.gl.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.gl.setSize(n, n, false);
    this.firma = '';
    this.arrancar();
  }

  private arrancar() {
    if (this.corre) return;
    this.corre = true;
    let antes = performance.now();
    const paso = (ahora: number) => {
      if (!this.visible) {
        this.corre = false;
        return;
      }
      this.cuadro(limitar((ahora - antes) / 1000, 0, 0.1));
      antes = ahora;
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }

  private cuadro(dt: number) {
    this.t += dt;
    const reducir = quieto.matches;
    const atento = this.t < this.mira.hasta;
    if (this.muda) {
      this.muda.t += dt / 0.75;
      const k = Math.min(1, this.muda.t);
      this.vestir(1 - (1 - k) ** 3);
      if (k === 1) this.muda = null;
    }
    if (this.gesto || atento || this.estadoActual) this.activa = this.t;
    const quieta = this.calma && this.t - this.activa > 4;
    let objetivo = calcularPose(this.estadoActual ?? (atento ? 'atenta' : 'reposo'), this.t, {
      reducirMovimiento: reducir || quieta,
      mirada: atento ? this.mira : undefined,
    });
    if (this.gesto && !reducir) {
      const conGesto = aplicarGesto(this.gesto.nombre, this.t - this.gesto.desde, objetivo);
      if (conGesto) objetivo = conGesto;
      else this.gesto = null;
    }
    // Después de un giro completo, vuelve al frente sin devolverse.
    if (!this.gesto && this.pose && Math.abs(this.pose.giro) > Math.PI) {
      const vueltas = Math.round(this.pose.giro / TAU);
      this.pose = { ...this.pose, giro: this.pose.giro - TAU * vueltas };
    }
    const p = siguientePose(this.pose, objetivo, dt, reducir);
    this.pose = p;

    // Subir, inclinarse y estirarse van en CSS: no obligan a dibujar de nuevo.
    const unidad = (this.lado || 300) / 2.6;
    const e = p.estiramiento;
    this.lienzo.style.transform =
      `translateY(${(-p.y * unidad).toFixed(2)}px) rotate(${(-p.inclinacion).toFixed(4)}rad) ` +
      `scale(${(1 / Math.sqrt(e)).toFixed(4)},${e.toFixed(4)})`;

    const feliz = p.felicidad > 0.5;
    const puntas = p.puntas.map((v) => Math.round(v * 60) / 60);
    const firma = [
      p.giro,
      p.aperturaOjos,
      p.miradaX,
      p.miradaY,
      p.brillo,
      p.tamanoOjos,
      feliz ? 1 : 0,
      ...puntas,
    ]
      .map((v) => v.toFixed(3))
      .join();
    if (firma === this.firma) return;
    this.firma = firma;

    this.uniformes.uPuntas.value = puntas;
    this.raiz.rotation.y = p.giro;
    for (const ojo of this.pares) {
      ojo.abierto.visible = !feliz;
      ojo.feliz.visible = feliz;
      const alto = feliz ? 1 : Math.max(0.06, p.aperturaOjos);
      ojo.grupo.scale.set(p.tamanoOjos, p.tamanoOjos * alto, 1);
    }
    this.ojos.position.x = 0.07 * p.miradaX;
    this.ojos.position.y = CARA.y + 0.015 + 0.05 * p.miradaY;
    this.mCuerpo.emissiveIntensity = p.brillo;
    this.gl.render(this.escena, this.camara);
  }
}

function limitar(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}
