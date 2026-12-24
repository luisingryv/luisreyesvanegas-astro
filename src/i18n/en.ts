import type { Dictionary } from './es';

// Inglés (20 nov 2026), traducido del español a pedido de Luis. Luis lo mandó publicar el
// 22 nov 2026.
export const en: Dictionary = {
  meta: {
    siteName: 'Luis Reyes Vanegas',
    ogImageAlt:
      'Luis Carlos Reyes Vanegas, cloud and AI solutions architect, next to the LR monogram',
  },
  a11y: {
    skipToContent: 'Skip to content',
    mainNav: 'Main navigation',
    footerNav: 'Footer links',
    languageNav: 'Language',
    menu: 'Menu',
    cambiarIdioma: 'Change language',
  },
  nav: {
    consultoria: 'Consulting',
    productos: 'Products',
    casos: 'Case studies',
    eventos: 'Events',
    sobreMi: 'About me',
    noticias: 'News',
  },
  // BORRADOR (24 dic 2026): submenú, atajo, formulario corto y mensajes de WhatsApp en inglés.
  // Luis no los ha aprobado todavía.
  submenu: {
    nube: { titulo: 'Cloud', texto: 'Costs, migration, security and architecture' },
    adopcionIa: {
      titulo: 'AI adoption',
      texto: 'An avatar for your company and workshops for your team',
    },
  },
  atajo: {
    grupo: 'Quick contact',
    whatsapp: 'WhatsApp',
    escribeme: 'Message me on WhatsApp',
    abrirMei: 'Open Mei',
    cerrar: 'Close',
    hola: "Hi, I'm Mei",
    pregunta: 'How would you like to continue?',
    escribir: 'Message Luis',
    datos: 'Leave my details',
    cerrarGlobo: "Close Mei's message",
    // BORRADOR (24 dic 2026): falta que Luis apruebe estos textos.
    globos: {
      saludo: "Hi! I'm Mei. Can I help you with anything?",
      paginas: {
        home: ['Need help with your cloud or with AI?', 'Can I help you find something?'],
        consultoria: ['Want to know more about consulting?', 'Is your cloud bill going up?'],
        sesionArquitectura: ['Any questions about the session?'],
        optimizarCostos: ['Is your cloud bill going up?'],
        escalarInfraestructura: ['Growing soon and want to be ready?'],
        retainers: ['Want to know how the monthly support works?'],
        adopcionIa: ['Would you like an avatar in your company?', 'Want a workshop for your team?'],
        productos: ['Want to know more about Trama?'],
        programasAws: ['Want to know if your company qualifies?'],
        casos: ['Does your case look like any of these?'],
        eventos: ['Want Luis at your event?'],
        speaker: ['Want Luis at your event?'],
        prensa: ['Need anything for your story?'],
        sobreMi: ['Want to know more about Luis?'],
        noticias: ['Can I help with anything about cloud or AI?'],
        contacto: ['Can I help you choose where to start?'],
        cv: [],
        galerias: [],
        privacidad: [],
        terminos: [],
      },
    },
  },
  rapido: {
    whatsapp: 'Message me on WhatsApp',
    traes: 'You bring:',
    cambiar: 'Change',
    recado: 'This is the message I get:',
    titulo: "Or leave me your details and I'll write to you",
    interes: "I'm interested in",
    telefono: 'WhatsApp',
    enviar: 'Send my details',
    enviado: "Thank you. I got your details and I'll write to you soon.",
  },
  whatsapp: {
    hola: "Hi Luis, I'm coming from {de}.",
    conNombre: "Hi Luis, I'm {nombre} and I'm coming from {de}.",
    tema: "I'd like to talk about {tema}.",
    caso: 'I saw the {caso} case and I want something similar for my company.',
    general: { de: 'your site', quiero: "I'd like to talk to you." },
    paginas: {
      home: { de: 'your site', quiero: "I'd like to tell you about my case." },
      consultoria: { de: 'your Cloud page', quiero: "I'd like to talk about my case." },
      sesionArquitectura: {
        de: 'the architecture session page',
        quiero: "I'd like to book mine.",
      },
      optimizarCostos: { de: 'your cloud costs page', quiero: "I'd like to review my bill." },
      escalarInfraestructura: {
        de: 'your infrastructure scaling page',
        quiero: "I'd like to know if mine can take it.",
      },
      retainers: {
        de: 'your monthly support page',
        quiero: "I'd like to know how we would work.",
      },
      adopcionIa: {
        de: 'your AI adoption page',
        quiero: 'I want an avatar for my company.',
      },
      programasAws: {
        de: 'your AWS programs page',
        quiero: "I'd like to know if my company qualifies.",
      },
      productos: { de: 'your products page', quiero: "I'd like to learn about Trama AI." },
      casos: { de: 'your case studies page', quiero: 'I want something similar for my company.' },
      eventos: { de: 'your events page', quiero: "I'd like to invite you to speak." },
      speaker: { de: 'your talks page', quiero: "I'd like to invite you to speak." },
      prensa: { de: 'your press page', quiero: "I'd like to request an interview." },
      cv: { de: 'your CV', quiero: "I'd like to talk to you about a role." },
      noticias: { de: 'your news page', quiero: "I'd like to talk to you about a topic." },
    },
  },
  header: {
    cta: 'Book a session',
    // Adopción de IA: lleva al contacto de la página.
    hablemos: 'Let’s talk',
    charlas: 'Invite me to speak',
    prensa: 'Request an interview',
    programas: 'Evaluate my case',
  },
  footer: {
    linkedin: 'LinkedIn',
    charlas: 'Talks',
    prensa: 'Press',
    contacto: 'Contact',
    evolutecc: 'Custom development: EvolutecC',
    legal: 'Privacy and terms',
    copyright: '© 2026 Luis Reyes Vanegas',
  },
  noticias: {
    eyebrow: 'News',
    titulo: "What I'm reading about cloud and AI",
    bajada:
      'Tech news with my take: what changes and what it means for companies building in the cloud.',
    verTodas: 'See all news',
    leer: (titulo: string) => `Read: ${titulo}`,
    fuente: 'Source',
    leerFuente: (medio: string) => `Read the original story on ${medio}`,
    relacionada: 'If this hits close to home',
    volver: 'All news',
    borrador: 'Draft',
    imagen: 'Image',
    vacio: "I'll soon publish here the news I'm following.",
    paginas: {
      optimizarCostos: 'Cut cloud costs',
      escalarInfraestructura: 'Scale your infrastructure',
      sesionArquitectura: 'Architecture session',
      adopcionIa: 'AI adoption',
      programasAws: 'AWS MAP program',
      productos: 'Trama AI',
    },
  },
  galeria: {
    ver: (n: number) => `See ${n} photos`,
    verDe: (n: number, titulo: string) => `See all ${n} photos from ${titulo}`,
    cerrar: 'Close',
    anterior: 'Previous photo',
    siguiente: 'Next photo',
    posicion: '{i} of {n}',
  },
  historia: {
    nivel: (n: number) => `Level ${n}`,
    completado: 'Completed',
    impacto: 'Impact',
    recorridoCompleto: 'Full journey',
    edad: (n: number) => `Age ${n}`,
    resumen: (r: { anios: number; hitos: number; desde: number; hasta: number }) =>
      `${r.anios} years · ${r.hitos} milestones · ${r.desde}–${r.hasta}`,
    enJuego: 'In play',
    bloqueado: 'Locked',
    deHitos: (total: number) => `of ${total} milestones`,
    nivelCompletado: (n: number) => `Level ${n} completed`,
    siguiente: (nombre: string) => `Next: ${nombre}`,
    desbloqueado: (nombre: string) => `Unlocked: ${nombre}`,
    capitulos: 'Story chapters',
  },
  certificaciones: {
    verificar: 'Verify',
    conteo: (total: number, enProceso: number) => `of ${total} earned · ${enProceso} in progress`,
    filtros: {
      etiqueta: 'Filter badges',
      todas: 'All',
      obtenidas: 'Earned',
      enProceso: 'In progress',
    },
    estado: {
      obtenida: 'Earned',
      'en-proceso': 'In progress',
      'en-curso': 'Ongoing',
      'en-tramite': 'Pending',
    },
  },
  formulario: {
    enviando: 'Sending…',
    revisa: 'Check the highlighted fields.',
    demasiadas: 'I already got several messages from this email. Try again in an hour.',
    verificacion: "We couldn't verify the submission. Try again in a few seconds.",
    errores: {
      requerido: 'Fill in this field.',
      invalido: 'Check this entry.',
      emailInvalido: 'Enter a valid email, like name@company.com.',
      muyCorto: 'Write at least {min} characters.',
      muyLargo: 'It is too long.',
      debeAceptar: 'To send the message, accept the privacy policy.',
    },
  },
  contacto: {
    opciones: 'Contact options',
  },
  legal: {
    bajada:
      'How I handle your personal data and the rules for using this site. Effective {vigencia}.',
    navegacion: 'Legal documents',
    pendiente: 'pending',
  },
  logros: {
    bloqueado: 'Locked',
  },
  testimonios: {
    verFuente: 'See on LinkedIn',
  },
  pages: {
    home: {
      title: 'Cloud and AI solutions architect',
    },
    contacto: {
      title: 'Contact',
    },
    consultoria: {
      title: 'Cloud and AI architecture consulting',
    },
    adopcionIa: {
      title: 'AI adoption',
    },
    casos: {
      title: 'Case studies',
    },
    eventos: {
      title: 'Events and talks',
    },
    speaker: {
      title: 'Talks',
    },
    prensa: {
      title: 'Press kit',
    },
    cv: {
      title: 'CV · Cloud and AI solutions architect',
    },
    programasAws: {
      title: 'AWS can invest in your migration',
    },
    productos: {
      title: 'Products · Trama AI',
    },
    sobreMi: {
      title: 'About me',
    },
    noticias: {
      title: 'Cloud and AI news',
    },
  },
};
