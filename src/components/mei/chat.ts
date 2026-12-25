// El chat de Mei en el navegador. La conversación vive en el servidor: aquí solo se guardan, hasta
// cerrar la pestaña, su clave y lo que se ve, para seguir al cambiar de página.
import type { EventoMei } from '../../lib/mei/responder';
import { analizar, type Trozo } from '../../lib/mei/formato';
import { leerLineas } from '../../lib/mei/lineas';
import { opcionesDePais, textoDePais } from '../../lib/formularios/paises';
import { cargarTurnstile, mejorarFormulario } from '../formularios/formulario';
import {
  guardarEstado,
  leerEstado,
  meiActiva,
  type DatosContacto,
  type Estado,
  type Mensaje,
} from './estado';

interface Textos {
  escribiendo: string;
  tuDijiste: string;
  meiDijo: string;
  util: string;
  noUtil: string;
  graciasOpinion: string;
  saludo: string;
  errores: Record<string, string> & { general: string };
}

function nodos(trozos: Trozo[]): Node[] {
  return trozos.map((trozo) => {
    if (trozo.t === 'texto') return document.createTextNode(trozo.v);
    if (trozo.t === 'negrita') {
      const fuerte = document.createElement('strong');
      fuerte.textContent = trozo.v;
      return fuerte;
    }
    const enlace = document.createElement('a');
    enlace.href = trozo.href;
    enlace.textContent = trozo.v;
    enlace.className = 'font-bold text-link underline underline-offset-2';
    if (!trozo.href.startsWith('/')) {
      enlace.target = '_blank';
      enlace.rel = 'noopener';
    }
    return enlace;
  });
}

function pintarTexto(destino: HTMLElement, texto: string) {
  destino.replaceChildren(
    ...analizar(texto).map((parte) => {
      if (parte.t === 'parrafo') {
        const p = document.createElement('p');
        p.className = 'whitespace-pre-line';
        p.append(...nodos(parte.trozos));
        return p;
      }
      const lista = document.createElement('ul');
      lista.className = 'flex list-disc flex-col gap-1 pl-5';
      lista.append(
        ...parte.items.map((item) => {
          const li = document.createElement('li');
          li.append(...nodos(item));
          return li;
        }),
      );
      return lista;
    }),
  );
}

/** Mientras se escribe, un enlace a medias no se muestra. */
const sinEnlaceAMedias = (texto: string) => texto.replace(/\[[^\]\n]*(?:\](?:\([^)\s]*)?)?$/, '');

export function iniciarChat(raiz: HTMLElement) {
  const textos = JSON.parse(raiz.dataset.textos ?? '{}') as Textos;
  const idioma = raiz.dataset.idioma ?? 'es';
  const buscar = <T extends HTMLElement>(selector: string) => raiz.querySelector<T>(selector)!;
  const apagado = buscar('[data-apagada]');
  const activo = buscar('[data-activa]');
  const lista = buscar('[data-mensajes-mei]');
  const anuncio = buscar('[data-anuncio-mei]');
  const ejemplos = buscar('[data-ejemplos]');
  const formulario = buscar<HTMLFormElement>('[data-escribir]');
  const campo = buscar<HTMLTextAreaElement>('textarea');
  const boton = formulario.querySelector('button')!;
  const nueva = buscar<HTMLButtonElement>('[data-nueva]');
  const plantilla = raiz.querySelector<HTMLTemplateElement>('[data-contacto-mei]')!;

  let estado: Estado = leerEstado();
  let ocupado = false;

  const guardar = () => guardarEstado(estado);
  /** Le dice a la figura en 3D qué está pasando (lo escucha AtajoContacto). */
  const contar = (detail: 'pensando' | 'hablando' | 'escuchando') =>
    raiz.dispatchEvent(new CustomEvent('mei:estado', { bubbles: true, detail }));
  const anunciar = (texto: string) => {
    anuncio.textContent = '';
    requestAnimationFrame(() => (anuncio.textContent = texto));
  };
  const alFinal = () => (lista.scrollTop = lista.scrollHeight);

  // ─── Mensajes ───────────────────────────────────────────────

  const burbuja = (de: Mensaje['de']) => {
    const caja = document.createElement('div');
    caja.dataset.de = de;
    caja.className =
      de === 'tu'
        ? 'max-w-[85%] self-end rounded-md rounded-br-sm bg-primary px-4 py-2.5 text-on-primary'
        : 'flex max-w-[92%] flex-col items-start gap-1.5 self-start';
    const quien = document.createElement('span');
    quien.className = 'sr-only';
    quien.textContent = de === 'tu' ? textos.tuDijiste : textos.meiDijo;
    const cuerpo = document.createElement('div');
    if (de === 'mei') {
      cuerpo.className =
        'flex flex-col gap-2 rounded-md rounded-bl-sm bg-white/10 px-4 py-2.5 wrap-anywhere';
    } else cuerpo.className = 'whitespace-pre-line wrap-anywhere';
    caja.append(quien, cuerpo);
    lista.append(caja);
    return { caja, cuerpo };
  };

  const opiniones = (caja: HTMLElement, mensaje: Mensaje) => {
    const grupo = document.createElement('div');
    grupo.className = 'flex flex-wrap items-center gap-1 text-caption text-text-tertiary-on-dark';
    const gracias = document.createElement('span');
    gracias.setAttribute('role', 'status');
    const botones = (['bien', 'mal'] as const).map((opinion) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className =
        'rounded-pill px-2.5 py-1 transition-colors hover:text-ink aria-pressed:bg-white/10 aria-pressed:text-ink';
      b.textContent = opinion === 'bien' ? textos.util : textos.noUtil;
      b.setAttribute('aria-pressed', String(mensaje.opinion === opinion));
      b.addEventListener('click', async () => {
        const r = await fetch('/api/mei/opinion', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clave: estado.clave, n: mensaje.n, opinion }),
        }).catch(() => null);
        if (!r?.ok) return;
        mensaje.opinion = opinion;
        guardar();
        botones.forEach((otro) => otro.setAttribute('aria-pressed', String(otro === b)));
        gracias.textContent = opinion === 'mal' ? textos.graciasOpinion : '';
      });
      return b;
    });
    grupo.append(...botones, gracias);
    caja.append(grupo);
  };

  const pintarMensaje = (mensaje: Mensaje) => {
    const { caja, cuerpo } = burbuja(mensaje.de);
    if (mensaje.de === 'tu') cuerpo.textContent = mensaje.v;
    else pintarTexto(cuerpo, mensaje.v);
    if (mensaje.n) opiniones(caja, mensaje);
    return caja;
  };

  const quitarFalla = () => lista.querySelector('[data-falla]')?.remove();
  const mostrarFalla = (motivo: string) => {
    quitarFalla();
    const p = document.createElement('p');
    p.dataset.falla = '';
    p.className = 'font-bold text-error';
    p.textContent = textos.errores[motivo] ?? textos.errores.general;
    lista.append(p);
    alFinal();
    anunciar(p.textContent);
  };

  // ─── Datos de contacto ──────────────────────────────────────

  const abrirContacto = (datos: DatosContacto) => {
    lista.querySelector('form')?.remove();
    const copia = plantilla.content.cloneNode(true) as DocumentFragment;
    const form = copia.querySelector('form')!;
    // La plantilla solo trae el país inicial: la lista pesa y casi nadie abre este formulario.
    const paises = form.elements.namedItem('pais') as HTMLSelectElement;
    const inicial = paises.value;
    paises.replaceChildren(
      ...opcionesDePais(idioma).map((o) => {
        const elegido = o.valor === inicial;
        return new Option(textoDePais(o), o.valor, elegido, elegido);
      }),
    );
    const llenar = (nombre: string, valor: string | undefined) => {
      const control = form.elements.namedItem(nombre) as HTMLInputElement | null;
      if (control && valor) control.value = valor;
    };
    llenar('clave', estado.clave);
    llenar('mensaje', datos.resumen);
    llenar('nombre', datos.nombre);
    llenar('email', datos.correo);
    llenar('telefono', datos.telefono);
    llenar('pais', datos.pais);
    lista.append(form);
    mejorarFormulario(form);
    form.addEventListener('formulario:enviado', () => {
      form.remove();
      delete estado.contacto;
      const aviso = form.querySelector('[data-aviso-enviado]')?.textContent ?? '';
      const mensaje: Mensaje = { de: 'mei', v: aviso };
      estado.mensajes.push(mensaje);
      guardar();
      pintarMensaje(mensaje);
      alFinal();
      anunciar(aviso);
      campo.focus();
    });
  };

  // ─── Verificación antispam, solo al empezar una conversación ─

  const sitio = raiz.dataset.turnstileSitio;
  let widget: string | undefined;
  let token = '';
  let alLlegarToken: (() => void) | undefined;
  const prepararTurnstile = async () => {
    if (!sitio || estado.clave || widget !== undefined) return;
    try {
      const turnstile = await cargarTurnstile();
      widget ??= turnstile.render(buscar('[data-turnstile]'), {
        sitekey: sitio,
        theme: 'dark',
        size: 'flexible',
        appearance: 'interaction-only',
        language: 'auto',
        callback: (valor: string) => {
          token = valor;
          alLlegarToken?.();
        },
        'expired-callback': () => (token = ''),
        'error-callback': () => (token = ''),
      });
    } catch {
      // Bloqueado o caído: decide el servidor.
    }
  };
  const pedirToken = async () => {
    await prepararTurnstile();
    if (widget !== undefined && !token) {
      await new Promise<void>((resolve) => {
        alLlegarToken = resolve;
        setTimeout(resolve, 10_000);
      });
    }
    const usado = token;
    token = '';
    return usado || undefined;
  };

  // ─── Enviar ─────────────────────────────────────────────────

  const enviar = async (texto: string) => {
    if (ocupado || texto === '') return;
    ocupado = true;
    boton.disabled = true;
    quitarFalla();
    ejemplos.hidden = true;
    const mio: Mensaje = { de: 'tu', v: texto };
    const cajaMia = pintarMensaje(mio);
    campo.value = '';
    const { caja, cuerpo } = burbuja('mei');
    cuerpo.textContent = textos.escribiendo;
    cuerpo.classList.add('motion-safe:animate-pulse');
    alFinal();
    anunciar(textos.escribiendo);
    contar('pensando');

    // Si algo falla, el mensaje vuelve a la casilla para intentarlo otra vez.
    const fallar = (motivo: string) => {
      caja.remove();
      cajaMia.remove();
      if (campo.value === '') campo.value = texto;
      if (motivo === 'conversacion') reiniciar();
      mostrarFalla(motivo);
    };

    try {
      const inicio = !estado.clave;
      const turnstile = inicio ? await pedirToken() : undefined;
      const respuesta = await fetch('/api/mei', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mensaje: texto,
          clave: estado.clave,
          idioma,
          pagina: window.location.pathname,
          globo: estado.globo,
          ...(turnstile && { 'cf-turnstile-response': turnstile }),
        }),
      });
      if (inicio && widget !== undefined && !respuesta.ok) window.turnstile?.reset(widget);
      if (!respuesta.ok || !respuesta.body) {
        const { motivo } = (await respuesta.json().catch(() => ({}))) as { motivo?: string };
        return fallar(motivo ?? 'general');
      }

      let recibido = '';
      let contacto: DatosContacto | undefined;
      let n: number | undefined;
      for await (const evento of leerLineas<EventoMei>(respuesta.body)) {
        if (evento.t === 'clave') {
          estado.clave = evento.clave;
          guardar();
        } else if (evento.t === 'limpiar') recibido = '';
        else if (evento.t === 'contacto') contacto = evento.datos;
        else if (evento.t === 'fin') n = evento.n;
        else if (evento.t === 'error') return fallar(evento.motivo);
        else {
          if (recibido === '') contar('hablando');
          recibido += evento.v;
          cuerpo.classList.remove('motion-safe:animate-pulse');
          pintarTexto(cuerpo, sinEnlaceAMedias(recibido));
          alFinal();
        }
      }
      // Se cortó la conexión antes de terminar.
      if (n === undefined) return fallar('general');

      const suyo: Mensaje = { de: 'mei', v: recibido, n };
      pintarTexto(cuerpo, recibido);
      opiniones(caja, suyo);
      estado.mensajes.push(mio, suyo);
      delete estado.globo;
      if (contacto) {
        estado.contacto = contacto;
        abrirContacto(contacto);
      }
      guardar();
      nueva.hidden = false;
      // Con el formulario abierto se ve desde el mensaje de Mei, no desde el botón de enviar.
      if (contacto) {
        lista.scrollTop += caja.getBoundingClientRect().top - lista.getBoundingClientRect().top;
      } else alFinal();
      anunciar(`${textos.meiDijo} ${cuerpo.textContent}`);
    } catch {
      fallar('general');
    } finally {
      ocupado = false;
      boton.disabled = false;
      contar('escuchando');
      tomarGlobo();
    }
  };

  function reiniciar() {
    estado = { mensajes: [] };
    guardar();
    pintar();
  }

  function pintar() {
    lista.replaceChildren();
    // Si la persona llegó por un globito, su frase hace de saludo.
    if (estado.mensajes[0]?.de !== 'mei') pintarMensaje({ de: 'mei', v: textos.saludo });
    estado.mensajes.forEach(pintarMensaje);
    if (estado.contacto) abrirContacto(estado.contacto);
    const empezada = estado.mensajes.some((m) => m.de === 'tu');
    ejemplos.hidden = empezada;
    nueva.hidden = !empezada;
    alFinal();
  }

  // ─── Globito ────────────────────────────────────────────────
  // El atajo flotante deja en #mei-chat cuál tocó la persona (data-globo) y lo que decía
  // (data-globo-texto). Al servidor solo va lo primero: allá se busca la frase para Mei.

  const contenedor = raiz.closest<HTMLElement>('#mei-chat') ?? raiz;
  function tomarGlobo() {
    const { globo, globoTexto } = contenedor.dataset;
    if (!globo || !globoTexto || ocupado) return;
    delete contenedor.dataset.globo;
    delete contenedor.dataset.globoTexto;
    // Con el formulario a medio llenar no se interrumpe.
    if (estado.contacto) return;
    // Uno sin contestar se reemplaza: no se acumulan.
    if (estado.globo) estado.mensajes.pop();
    estado.globo = globo;
    estado.mensajes.push({ de: 'mei', v: globoTexto });
    guardar();
    pintar();
  }

  formulario.addEventListener('submit', (e) => {
    e.preventDefault();
    void enviar(campo.value.trim());
  });
  campo.addEventListener('keydown', (e) => {
    // Enter envía; con Mayúsculas hace un renglón. isComposing: teclados con composición.
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    e.preventDefault();
    formulario.requestSubmit();
  });
  campo.addEventListener('focus', () => void prepararTurnstile(), { once: true });
  ejemplos.addEventListener('click', (e) => {
    const ejemplo = (e.target as HTMLElement).closest('[data-ejemplo]');
    if (!ejemplo) return;
    campo.focus();
    void enviar(ejemplo.textContent!.trim());
  });
  nueva.addEventListener('click', () => {
    if (ocupado) return;
    reiniciar();
    campo.focus();
  });

  apagado.hidden = true;
  void meiActiva().then((activa) => {
    apagado.hidden = activa;
    activo.hidden = !activa;
    if (activa) {
      pintar();
      tomarGlobo();
      new MutationObserver(tomarGlobo).observe(contenedor, { attributeFilter: ['data-globo'] });
    }
    raiz.dataset.listo = '';
  });
}
