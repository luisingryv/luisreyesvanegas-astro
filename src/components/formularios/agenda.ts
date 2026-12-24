// Selector de hora de la llamada gratis dentro del formulario corto (24 dic 2026). Pide las horas
// libres cuando el formulario se acerca a la pantalla y las muestra en la zona de quien visita.
// Sin JavaScript, o si la agenda está apagada, no aparece: el formulario se envía sin hora.
interface Textos {
  dia: string;
  hora: string;
  zona: string;
  cargando: string;
  sinCupos: string;
}

export function conectarAgenda() {
  const caja = document.querySelector<HTMLElement>('[data-agenda]');
  const form = caja?.closest('form');
  if (!caja || !form) return;
  const t = JSON.parse(caja.dataset.agenda!) as Textos;
  const idioma = document.documentElement.lang || 'es';
  // "hora de Europa central" en lugar de "Europe/Madrid".
  const zona = new Intl.DateTimeFormat(idioma, { timeZoneName: 'longGeneric' })
    .formatToParts(new Date())
    .find((parte) => parte.type === 'timeZoneName')!.value;

  const diaLargo = new Intl.DateTimeFormat(idioma, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  const hora = new Intl.DateTimeFormat(idioma, { hour: 'numeric', minute: '2-digit' });

  let cupos: Date[] = [];
  let activa = false;

  const interes = () => new FormData(form).get('interes');

  const pildoras = (
    titulo: string,
    nombre: string,
    opciones: { valor: string; texto: string }[],
    elegida: string | undefined,
  ) => {
    const grupo = document.createElement('fieldset');
    grupo.className = 'flex min-w-0 flex-col gap-2';
    const leyenda = document.createElement('legend');
    leyenda.className = 'mb-2 text-[13px] font-bold';
    leyenda.textContent = titulo;
    const lista = document.createElement('div');
    lista.className = 'opciones-pildora';
    opciones.forEach(({ valor, texto }, i) => {
      const etiqueta = document.createElement('label');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = nombre;
      radio.value = valor;
      radio.required = true;
      radio.checked = valor === elegida;
      if (i === 0) radio.id = `rapido-${nombre}`;
      etiqueta.append(radio, texto);
      lista.append(etiqueta);
    });
    const error = document.createElement('p');
    error.id = `rapido-${nombre}-error`;
    error.className = 'text-small font-bold text-error';
    error.dataset.errorDe = `rapido-${nombre}`;
    error.hidden = true;
    grupo.append(leyenda, lista, error);
    return grupo;
  };

  const porDia = () => {
    const dias = new Map<string, Date[]>();
    for (const cupo of cupos) {
      const clave = diaLargo.format(cupo);
      dias.set(clave, [...(dias.get(clave) ?? []), cupo]);
    }
    return dias;
  };

  const nota = (texto: string) => {
    const p = document.createElement('p');
    p.className = 'text-small text-text-secondary-on-dark';
    p.textContent = texto;
    return p;
  };

  // El día no se envía: solo ordena las horas. Lo que viaja es `inicio`, la hora exacta.
  const pintar = (diaElegido?: string) => {
    if (!activa || interes() !== 'llamada') {
      caja.hidden = true;
      caja.replaceChildren();
      return;
    }
    caja.hidden = false;
    if (cupos.length === 0) return caja.replaceChildren(nota(t.sinCupos));
    const dias = porDia();
    const dia = diaElegido && dias.has(diaElegido) ? diaElegido : [...dias.keys()][0]!;
    const selectorDia = pildoras(
      t.dia,
      'dia',
      [...dias.keys()].map((d) => ({ valor: d, texto: d })),
      dia,
    );
    const horas = (d: string) =>
      pildoras(
        t.hora,
        'inicio',
        dias.get(d)!.map((c) => ({ valor: c.toISOString(), texto: hora.format(c) })),
        undefined,
      );
    let selectorHora = horas(dia);
    selectorDia.addEventListener('change', (e) => {
      const nuevo = horas((e.target as HTMLInputElement).value);
      selectorHora.replaceWith(nuevo);
      selectorHora = nuevo;
    });
    caja.replaceChildren(selectorDia, selectorHora, nota(t.zona.replace('{zona}', () => zona)));
  };

  const cargar = async () => {
    try {
      const respuesta = await fetch('/api/agenda/horarios');
      const cuerpo = (await respuesta.json()) as { activa: boolean; cupos: string[] };
      activa = respuesta.ok && cuerpo.activa;
      cupos = cuerpo.cupos.map((c) => new Date(c));
    } catch {
      activa = false;
    }
    pintar();
  };

  form.addEventListener('change', (e) => {
    if ((e.target as HTMLInputElement).name === 'interes') pintar();
  });
  // Los enlaces de la página ("Llamada de 20 min gratis") cambian el interés sin evento.
  document.addEventListener('click', (e) => {
    if ((e.target as Element).closest('[data-interes]')) setTimeout(pintar);
  });
  form.addEventListener('reset', () => setTimeout(() => void cargar()));
  form.addEventListener('agenda:actualizar', () => void cargar());

  const observador = new IntersectionObserver(
    (entradas) => {
      if (!entradas.some((e) => e.isIntersecting)) return;
      observador.disconnect();
      void cargar();
    },
    { rootMargin: '600px' },
  );
  observador.observe(form);
}
