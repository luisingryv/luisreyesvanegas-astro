import type { RouteKey } from './routes';

type GlobosDeMei = { saludo: string; paginas: Partial<Record<RouteKey, string[]>> };

export const es = {
  meta: {
    siteName: 'Luis Reyes Vanegas',
    ogImageAlt:
      'Luis Carlos Reyes Vanegas, arquitecto de soluciones cloud e IA, junto al monograma LR',
  },
  a11y: {
    skipToContent: 'Saltar al contenido',
    mainNav: 'Navegación principal',
    footerNav: 'Enlaces del pie de página',
    languageNav: 'Idioma',
    menu: 'Menú',
    cambiarIdioma: 'Cambiar idioma',
  },
  nav: {
    consultoria: 'Consultoría',
    productos: 'Productos',
    casos: 'Casos',
    eventos: 'Eventos',
    sobreMi: 'Sobre mí',
    // Aparece en el menú cuando hay al menos una noticia publicada (21 nov 2026).
    noticias: 'Noticias',
  },
  // Submenú de Consultoría (Luis, 24 dic 2026): Nube y Adopción de IA.
  submenu: {
    nube: { titulo: 'Nube', texto: 'Costos, migración, seguridad y arquitectura' },
    adopcionIa: {
      titulo: 'Adopción de IA',
      texto: 'Un avatar para tu empresa y talleres para tu equipo',
    },
  },
  // Atajo fijo de todas las páginas: WhatsApp y Mei (24 dic 2026).
  atajo: {
    grupo: 'Contacto rápido',
    whatsapp: 'WhatsApp',
    escribeme: 'Escríbeme por WhatsApp',
    abrirMei: 'Abrir a Mei',
    cerrar: 'Cerrar',
    hola: 'Hola, soy Mei',
    pregunta: '¿Cómo quieres seguir?',
    escribir: 'Escribirle a Luis',
    datos: 'Dejar mis datos',
    cerrarGlobo: 'Cerrar el mensaje de Mei',
    // Globitos de Mei (Luis, 24 dic 2026): invitan a escribirle, pocas veces y según la página.
    // `saludo` sale una vez por visita; una lista vacía deja la página sin globitos.
    globos: {
      saludo: '¡Hola! Soy Mei. ¿Puedo ayudarte con algo?',
      paginas: {
        home: ['¿Buscas ayuda con tu nube o con IA?', '¿Te ayudo a encontrar algo?'],
        consultoria: [
          '¿Quieres saber más de la consultoría?',
          '¿Tu factura de nube está subiendo?',
        ],
        sesionArquitectura: ['¿Tienes dudas sobre la sesión?'],
        optimizarCostos: ['¿Tu factura de nube está subiendo?'],
        escalarInfraestructura: ['¿Vas a crecer y quieres prepararte?'],
        retainers: ['¿Quieres saber cómo es el acompañamiento?'],
        adopcionIa: ['¿Te gustaría un avatar en tu empresa?', '¿Quieres un taller para tu equipo?'],
        productos: ['¿Quieres saber más de Trama?'],
        programasAws: ['¿Quieres saber si tu empresa califica?'],
        casos: ['¿Tu caso se parece a alguno de estos?'],
        eventos: ['¿Quieres a Luis en tu evento?'],
        speaker: ['¿Quieres a Luis en tu evento?'],
        prensa: ['¿Necesitas algo para tu nota?'],
        sobreMi: ['¿Quieres saber más de Luis?'],
        noticias: ['¿Te ayudo con algo de nube o de IA?'],
        contacto: ['¿Te ayudo a elegir por dónde empezar?'],
        cv: [],
        galerias: [],
        privacidad: [],
        terminos: [],
      },
    } as GlobosDeMei,
  },
  // Formulario corto: nombre, correo y WhatsApp con indicativo (24 dic 2026).
  rapido: {
    whatsapp: 'Háblame por WhatsApp',
    traes: 'Traes:',
    cambiar: 'Cambiar',
    recado: 'Este es el mensaje que me llega:',
    titulo: 'O déjame tus datos y te escribo',
    interes: 'Me interesa',
    telefono: 'WhatsApp',
    enviar: 'Enviar mis datos',
    enviado: 'Gracias. Recibí tus datos y te escribo pronto.',
  },
  // Mensaje con el que se abre WhatsApp: dice de qué página viene la persona.
  whatsapp: {
    hola: 'Hola Luis, vengo de {de}.',
    conNombre: 'Hola Luis, soy {nombre} y vengo de {de}.',
    tema: 'Quiero hablar sobre {tema}.',
    caso: 'Vi el caso {caso} y quiero algo parecido para mi empresa.',
    general: { de: 'tu sitio', quiero: 'Quiero hablar contigo.' },
    paginas: {
      home: { de: 'tu sitio', quiero: 'Quiero contarte mi caso.' },
      consultoria: { de: 'tu página de Nube', quiero: 'Quiero hablar de mi caso.' },
      sesionArquitectura: {
        de: 'la página de la sesión de arquitectura',
        quiero: 'Quiero agendar la mía.',
      },
      optimizarCostos: { de: 'tu página de costos de nube', quiero: 'Quiero revisar mi factura.' },
      escalarInfraestructura: {
        de: 'tu página de escalar la infraestructura',
        quiero: 'Quiero saber si la mía aguanta.',
      },
      retainers: {
        de: 'tu página de acompañamiento mensual',
        quiero: 'Quiero saber cómo trabajaríamos.',
      },
      adopcionIa: {
        de: 'tu página de Adopción de IA',
        quiero: 'Quiero un avatar para mi empresa.',
      },
      programasAws: {
        de: 'tu página de programas de AWS',
        quiero: 'Quiero saber si mi empresa califica.',
      },
      productos: { de: 'tu página de productos', quiero: 'Quiero conocer Trama AI.' },
      casos: { de: 'tu página de casos', quiero: 'Quiero algo parecido para mi empresa.' },
      eventos: { de: 'tu página de eventos', quiero: 'Quiero invitarte a hablar.' },
      speaker: { de: 'tu página de charlas', quiero: 'Quiero invitarte a hablar.' },
      prensa: { de: 'tu página de prensa', quiero: 'Quiero pedirte una entrevista.' },
      cv: { de: 'tu CV', quiero: 'Quiero hablar contigo sobre un rol.' },
      noticias: { de: 'tu página de noticias', quiero: 'Quiero hablar contigo sobre un tema.' },
    },
  },
  header: {
    cta: 'Agendar sesión',
    // Adopción de IA: lleva al contacto de la página.
    hablemos: 'Hablemos',
    // El botón cambia en algunas páginas (componentes globales del prototipo).
    charlas: 'Invitarme a hablar',
    prensa: 'Pedir una entrevista',
    programas: 'Evaluar mi caso',
  },
  footer: {
    linkedin: 'LinkedIn',
    charlas: 'Charlas',
    prensa: 'Prensa',
    contacto: 'Contacto',
    evolutecc: 'Desarrollo a la medida: EvolutecC',
    legal: 'Privacidad y términos',
    copyright: '© 2026 Luis Reyes Vanegas',
  },
  noticias: {
    eyebrow: 'Noticias',
    titulo: 'Lo que estoy leyendo sobre nube e IA',
    bajada:
      'Noticias de tecnología con mi lectura: qué cambia y qué significa para las empresas que construyen en la nube.',
    verTodas: 'Ver todas las noticias',
    leer: (titulo: string) => `Leer: ${titulo}`,
    fuente: 'Fuente',
    leerFuente: (medio: string) => `Leer la noticia original en ${medio}`,
    relacionada: 'Si esto te toca de cerca',
    volver: 'Todas las noticias',
    borrador: 'Borrador',
    imagen: 'Imagen',
    vacio: 'Pronto publicaré aquí las noticias que estoy siguiendo.',
    paginas: {
      optimizarCostos: 'Optimizar costos de nube',
      escalarInfraestructura: 'Escalar tu infraestructura',
      sesionArquitectura: 'Sesión de arquitectura',
      adopcionIa: 'Adopción de IA',
      programasAws: 'Programa MAP de AWS',
      productos: 'Trama AI',
    },
  },
  galeria: {
    ver: (n: number) => `Ver ${n} fotos`,
    verDe: (n: number, titulo: string) => `Ver las ${n} fotos de ${titulo}`,
    cerrar: 'Cerrar',
    anterior: 'Foto anterior',
    siguiente: 'Foto siguiente',
    /** {i} y {n} se reemplazan en el navegador. */
    posicion: '{i} de {n}',
  },
  historia: {
    nivel: (n: number) => `Nivel ${n}`,
    completado: 'Completado',
    impacto: 'Impacto',
    recorridoCompleto: 'Recorrido completo',
    edad: (n: number) => `${n} años`,
    resumen: (r: { anios: number; hitos: number; desde: number; hasta: number }) =>
      `${r.anios} años · ${r.hitos} hitos · ${r.desde}–${r.hasta}`,
    enJuego: 'En juego',
    bloqueado: 'Bloqueado',
    deHitos: (total: number) => `de ${total} hitos`,
    nivelCompletado: (n: number) => `Nivel ${n} completado`,
    siguiente: (nombre: string) => `Siguiente: ${nombre}`,
    desbloqueado: (nombre: string) => `Desbloqueado: ${nombre}`,
    capitulos: 'Capítulos de la historia',
  },
  certificaciones: {
    verificar: 'Verificar',
    conteo: (total: number, enProceso: number) => `de ${total} obtenidas · ${enProceso} en proceso`,
    filtros: {
      etiqueta: 'Filtrar insignias',
      todas: 'Todas',
      obtenidas: 'Obtenidas',
      enProceso: 'En proceso',
    },
    estado: {
      obtenida: 'Obtenida',
      'en-proceso': 'En proceso',
      'en-curso': 'En curso',
      'en-tramite': 'En trámite',
    },
  },
  // Formularios con JavaScript: errores por campo y estados. Aprobados por Luis el 20 nov 2026.
  formulario: {
    enviando: 'Enviando…',
    revisa: 'Revisa los campos marcados.',
    demasiadas: 'Ya recibí varios mensajes desde este correo. Vuelve a intentarlo en una hora.',
    verificacion: 'No pudimos verificar el envío. Vuelve a intentarlo en unos segundos.',
    errores: {
      requerido: 'Completa este campo.',
      invalido: 'Revisa este dato.',
      emailInvalido: 'Escribe un correo válido, como nombre@empresa.com.',
      muyCorto: 'Escribe al menos {min} caracteres.',
      muyLargo: 'Es demasiado largo.',
      debeAceptar: 'Para enviar el mensaje, acepta la política de privacidad.',
    },
  },
  contacto: {
    opciones: 'Opciones de contacto',
  },
  legal: {
    bajada:
      'Cómo trato tus datos personales y las reglas de uso de este sitio. Vigente desde {vigencia}.',
    navegacion: 'Documentos legales',
    // Solo en local, mientras falte el dato (nunca se publica).
    pendiente: 'pendiente',
  },
  logros: {
    // Pieza 02: rótulo de la tarjeta antes de desbloquearse.
    bloqueado: 'Bloqueado',
  },
  testimonios: {
    verFuente: 'Ver en LinkedIn',
  },
  pages: {
    // Posicionamiento del documento madre (sección 2).
    home: {
      title: 'Arquitecto de soluciones cloud e IA',
    },
    contacto: {
      title: 'Contacto',
    },
    consultoria: {
      title: 'Consultoría en arquitectura cloud e IA',
    },
    adopcionIa: {
      title: 'Adopción de IA',
    },
    casos: {
      title: 'Casos de éxito',
    },
    eventos: {
      title: 'Eventos y charlas',
    },
    speaker: {
      title: 'Charlas',
    },
    prensa: {
      title: 'Kit de prensa',
    },
    cv: {
      title: 'CV · Arquitecto de soluciones cloud e IA',
    },
    programasAws: {
      title: 'AWS puede invertir en tu migración',
    },
    productos: {
      title: 'Productos · Trama AI',
    },
    sobreMi: {
      title: 'Sobre mí',
    },
    noticias: {
      title: 'Noticias de nube e IA',
    },
  },
};

export type Dictionary = typeof es;
