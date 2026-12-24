import type { Dictionary } from './es';

// Portugués de Brasil (20 nov 2026), traducido del español a pedido de Luis. Luis lo mandó publicar
// el 22 nov 2026.
export const pt: Dictionary = {
  meta: {
    siteName: 'Luis Reyes Vanegas',
    ogImageAlt:
      'Luis Carlos Reyes Vanegas, arquiteto de soluções cloud e IA, ao lado do monograma LR',
  },
  a11y: {
    skipToContent: 'Pular para o conteúdo',
    mainNav: 'Navegação principal',
    footerNav: 'Links do rodapé',
    languageNav: 'Idioma',
    menu: 'Menu',
    cambiarIdioma: 'Mudar idioma',
  },
  nav: {
    consultoria: 'Consultoria',
    productos: 'Produtos',
    casos: 'Casos',
    eventos: 'Eventos',
    sobreMi: 'Sobre mim',
    noticias: 'Notícias',
  },
  // BORRADOR (24 dic 2026): submenú, atajo, formulario corto y mensajes de WhatsApp en portugués.
  // Luis no los ha aprobado todavía.
  submenu: {
    nube: { titulo: 'Nuvem', texto: 'Custos, migração, segurança e arquitetura' },
    adopcionIa: {
      titulo: 'Adoção de IA',
      texto: 'Um avatar para sua empresa e workshops para sua equipe',
    },
  },
  atajo: {
    grupo: 'Contato rápido',
    whatsapp: 'WhatsApp',
    escribeme: 'Escreva para mim no WhatsApp',
    abrirMei: 'Abrir a Mei',
    cerrar: 'Fechar',
    hola: 'Olá, sou a Mei',
    pregunta: 'Como você quer continuar?',
    escribir: 'Escrever para o Luis',
    datos: 'Deixar meus dados',
    cerrarGlobo: 'Fechar a mensagem da Mei',
    // BORRADOR (24 dic 2026): falta que Luis apruebe estos textos.
    globos: {
      saludo: 'Olá! Sou a Mei. Posso ajudar com algo?',
      paginas: {
        home: ['Precisa de ajuda com sua nuvem ou com IA?', 'Posso ajudar a encontrar algo?'],
        consultoria: ['Quer saber mais sobre a consultoria?', 'Sua fatura de nuvem está subindo?'],
        sesionArquitectura: ['Tem dúvidas sobre a sessão?'],
        optimizarCostos: ['Sua fatura de nuvem está subindo?'],
        escalarInfraestructura: ['Vai crescer e quer se preparar?'],
        retainers: ['Quer saber como é o acompanhamento?'],
        adopcionIa: ['Gostaria de um avatar na sua empresa?', 'Quer uma oficina para sua equipe?'],
        productos: ['Quer saber mais sobre a Trama?'],
        programasAws: ['Quer saber se sua empresa se qualifica?'],
        casos: ['Seu caso se parece com algum destes?'],
        eventos: ['Quer o Luis no seu evento?'],
        speaker: ['Quer o Luis no seu evento?'],
        prensa: ['Precisa de algo para sua matéria?'],
        sobreMi: ['Quer saber mais sobre o Luis?'],
        noticias: ['Posso ajudar com algo de nuvem ou de IA?'],
        contacto: ['Posso ajudar a escolher por onde começar?'],
        cv: [],
        galerias: [],
        privacidad: [],
        terminos: [],
      },
    },
  },
  rapido: {
    whatsapp: 'Fale comigo pelo WhatsApp',
    traes: 'Você traz:',
    cambiar: 'Mudar',
    recado: 'Esta é a mensagem que chega para mim:',
    titulo: 'Ou deixe seus dados e eu escrevo para você',
    interes: 'Tenho interesse em',
    telefono: 'WhatsApp',
    enviar: 'Enviar meus dados',
    enviado: 'Obrigado. Recebi seus dados e escrevo em breve.',
  },
  whatsapp: {
    hola: 'Olá Luis, venho da {de}.',
    conNombre: 'Olá Luis, sou {nombre} e venho da {de}.',
    tema: 'Quero falar sobre {tema}.',
    caso: 'Vi o caso {caso} e quero algo parecido para minha empresa.',
    general: { de: 'sua página', quiero: 'Quero falar com você.' },
    paginas: {
      home: { de: 'sua página', quiero: 'Quero contar meu caso.' },
      consultoria: { de: 'sua página de Nuvem', quiero: 'Quero falar do meu caso.' },
      sesionArquitectura: {
        de: 'página da sessão de arquitetura',
        quiero: 'Quero agendar a minha.',
      },
      optimizarCostos: {
        de: 'sua página de custos de nuvem',
        quiero: 'Quero revisar minha fatura.',
      },
      escalarInfraestructura: {
        de: 'sua página de escalar a infraestrutura',
        quiero: 'Quero saber se a minha aguenta.',
      },
      retainers: {
        de: 'sua página de acompanhamento mensal',
        quiero: 'Quero saber como trabalharíamos.',
      },
      adopcionIa: {
        de: 'sua página de Adoção de IA',
        quiero: 'Quero um avatar para minha empresa.',
      },
      programasAws: {
        de: 'sua página de programas da AWS',
        quiero: 'Quero saber se minha empresa se qualifica.',
      },
      productos: { de: 'sua página de produtos', quiero: 'Quero conhecer a Trama AI.' },
      casos: { de: 'sua página de casos', quiero: 'Quero algo parecido para minha empresa.' },
      eventos: { de: 'sua página de eventos', quiero: 'Quero convidar você para falar.' },
      speaker: { de: 'sua página de palestras', quiero: 'Quero convidar você para falar.' },
      prensa: { de: 'sua página de imprensa', quiero: 'Quero pedir uma entrevista.' },
      cv: { de: 'página do seu CV', quiero: 'Quero falar com você sobre uma vaga.' },
      noticias: { de: 'sua página de notícias', quiero: 'Quero falar com você sobre um tema.' },
    },
  },
  header: {
    cta: 'Agendar sessão',
    // Adopción de IA: lleva al contacto de la página.
    hablemos: 'Vamos conversar',
    charlas: 'Convide-me para falar',
    prensa: 'Pedir uma entrevista',
    programas: 'Avaliar meu caso',
  },
  footer: {
    linkedin: 'LinkedIn',
    charlas: 'Palestras',
    prensa: 'Imprensa',
    contacto: 'Contato',
    evolutecc: 'Desenvolvimento sob medida: EvolutecC',
    legal: 'Privacidade e termos',
    copyright: '© 2026 Luis Reyes Vanegas',
  },
  noticias: {
    eyebrow: 'Notícias',
    titulo: 'O que estou lendo sobre nuvem e IA',
    bajada:
      'Notícias de tecnologia com a minha leitura: o que muda e o que significa para as empresas que constroem na nuvem.',
    verTodas: 'Ver todas as notícias',
    leer: (titulo: string) => `Ler: ${titulo}`,
    fuente: 'Fonte',
    leerFuente: (medio: string) => `Ler a notícia original em ${medio}`,
    relacionada: 'Se isso toca você de perto',
    volver: 'Todas as notícias',
    borrador: 'Rascunho',
    imagen: 'Imagem',
    vacio: 'Em breve vou publicar aqui as notícias que estou acompanhando.',
    paginas: {
      optimizarCostos: 'Otimizar custos de nuvem',
      escalarInfraestructura: 'Escalar sua infraestrutura',
      sesionArquitectura: 'Sessão de arquitetura',
      adopcionIa: 'Adoção de IA',
      programasAws: 'Programa MAP da AWS',
      productos: 'Trama AI',
    },
  },
  galeria: {
    ver: (n: number) => `Ver ${n} fotos`,
    verDe: (n: number, titulo: string) => `Ver as ${n} fotos de ${titulo}`,
    cerrar: 'Fechar',
    anterior: 'Foto anterior',
    siguiente: 'Próxima foto',
    posicion: '{i} de {n}',
  },
  historia: {
    nivel: (n: number) => `Nível ${n}`,
    completado: 'Concluído',
    impacto: 'Impacto',
    recorridoCompleto: 'Trajetória completa',
    edad: (n: number) => `${n} anos`,
    resumen: (r: { anios: number; hitos: number; desde: number; hasta: number }) =>
      `${r.anios} anos · ${r.hitos} marcos · ${r.desde}–${r.hasta}`,
    enJuego: 'Em jogo',
    bloqueado: 'Bloqueado',
    deHitos: (total: number) => `de ${total} marcos`,
    nivelCompletado: (n: number) => `Nível ${n} concluído`,
    siguiente: (nombre: string) => `Próximo: ${nombre}`,
    desbloqueado: (nombre: string) => `Desbloqueado: ${nombre}`,
    capitulos: 'Capítulos da história',
  },
  certificaciones: {
    verificar: 'Verificar',
    conteo: (total: number, enProceso: number) => `de ${total} obtidas · ${enProceso} em andamento`,
    filtros: {
      etiqueta: 'Filtrar insígnias',
      todas: 'Todas',
      obtenidas: 'Obtidas',
      enProceso: 'Em andamento',
    },
    estado: {
      obtenida: 'Obtida',
      'en-proceso': 'Em andamento',
      'en-curso': 'Em curso',
      'en-tramite': 'Em trâmite',
    },
  },
  formulario: {
    enviando: 'Enviando…',
    revisa: 'Revise os campos marcados.',
    demasiadas: 'Já recebi várias mensagens deste e-mail. Tente novamente em uma hora.',
    verificacion: 'Não conseguimos verificar o envio. Tente novamente em alguns segundos.',
    reserva:
      'Enviei um e-mail para você. Abra o link para confirmar o horário: até lá ele não fica reservado.',
    cupo: 'Esse horário não está mais livre. Escolha outro.',
    errores: {
      requerido: 'Preencha este campo.',
      invalido: 'Revise este dado.',
      emailInvalido: 'Escreva um e-mail válido, como nome@empresa.com.',
      muyCorto: 'Escreva pelo menos {min} caracteres.',
      muyLargo: 'É longo demais.',
      debeAceptar: 'Para enviar a mensagem, aceite a política de privacidade.',
    },
  },
  // Borrador de traducción: Luis no lo ha aprobado (24 dic 2026).
  agenda: {
    dia: 'Escolha o dia',
    hora: 'Escolha o horário',
    zona: 'No seu fuso: {zona}',
    cargando: 'Buscando horários livres…',
    sinCupos:
      'Não há horários livres nos próximos dias. Envie seus dados e eu escrevo para agendar.',
    correoAsunto: 'Confirme sua ligação com Luis Reyes Vanegas',
    correoHola:
      'Você pediu uma ligação gratuita de 20 minutos com Luis Reyes Vanegas para {fecha}.',
    correoPide: 'Para confirmar, abra este link e aperte o botão:',
    correoVence: 'O horário fica reservado quando você confirma. O link funciona até {vence}.',
    correoIgnora: 'Se não foi você, ignore este e-mail: nada será agendado.',
    citaTitulo: 'Ligação gratuita com Luis Reyes Vanegas · {nombre}',
    citaDetalle:
      'Ligação de 20 minutos para saber se posso ajudar e por onde convém começar. Se não puder participar, recuse este convite.',
    tituloPagina: 'Confirme sua ligação',
    confirmar: {
      titulo: 'Confirme sua ligação',
      texto:
        'É uma ligação gratuita de 20 minutos com Luis Reyes Vanegas. Ao confirmar, você recebe o convite com o link do Google Meet.',
      boton: 'Confirmar a ligação',
    },
    confirmada: {
      titulo: 'Sua ligação está confirmada',
      texto: 'O convite com o link do Google Meet chega no seu e-mail.',
    },
    ocupado: {
      titulo: 'Esse horário não está mais livre',
      texto: 'Outra pessoa confirmou antes. Escolha outro horário.',
    },
    vencido: {
      titulo: 'O link não funciona mais',
      texto: 'Venceu ou está incompleto. Peça outro horário e você recebe um novo link.',
    },
    yaTiene: {
      titulo: 'Você já tem uma ligação agendada',
      texto: 'Procure o convite no seu e-mail. Se precisar mudar, escreva para mim.',
    },
    noDisponible: {
      titulo: 'Não consegui confirmar a ligação',
      texto: 'Algo falhou do meu lado. Abra o link do e-mail de novo em alguns minutos.',
    },
    otraHora: 'Escolher outro horário',
  },
  // Mei atende os visitantes (24 dic 2026). Borrador: falta la aprobación de Luis.
  mei: {
    saludo:
      'Olá, sou a Mei, a assistente de inteligência artificial do Luis. Pergunte sobre o trabalho dele ou me conte do que você precisa.',
    aviso:
      'A Mei é uma inteligência artificial e pode errar. Guardamos a conversa para melhorar as respostas; não escreva senhas nem dados sensíveis.',
    avisoEnlace: 'Como tratamos seus dados',
    ejemplos: ['O que o Luis faz?', 'Como é a sessão de arquitetura?', 'Quero falar com o Luis'],
    ejemplosEtiqueta: 'Ideias para começar',
    conversacion: 'Conversa com a Mei',
    etiqueta: 'Sua mensagem',
    pista: 'Escreva sua mensagem',
    enviar: 'Enviar',
    escribiendo: 'A Mei está escrevendo…',
    tuDijiste: 'Você:',
    meiDijo: 'Mei:',
    util: 'Ajudou',
    noUtil: 'Não ajudou',
    graciasOpinion: 'Obrigada. O Luis vai revisar.',
    contactoTitulo: 'Seus dados para o Luis',
    contactoMensaje: 'Do que você precisa',
    contactoEnviado: 'Pronto, o Luis já recebeu seus dados. Ele responde em breve.',
    nueva: 'Começar de novo',
    apagada: 'Agora não posso conversar. Escreva para o Luis e ele responde em breve.',
    apagadaEnlace: 'Ir para Contato',
    errores: {
      general: 'Não consegui responder. Tente de novo em um momento.',
      demasiadas: 'São muitas mensagens seguidas. Espere um pouco ou escreva para o Luis.',
      tope: 'Chegamos ao fim desta conversa. Para continuar, escreva para o Luis.',
      descanso: 'Hoje já respondi tudo o que podia. Escreva para o Luis e ele responde em breve.',
      ocupada: 'Ainda estou respondendo a sua mensagem anterior.',
      verificacion: 'Não conseguimos verificar o envio. Tente de novo em alguns segundos.',
      conversacion: 'Essa conversa já não está guardada. Vamos começar de novo.',
    },
  },
  contacto: {
    opciones: 'Opções de contato',
  },
  legal: {
    bajada:
      'Como trato seus dados pessoais e as regras de uso deste site. Em vigor desde {vigencia}.',
    navegacion: 'Documentos legais',
    pendiente: 'pendente',
  },
  logros: {
    bloqueado: 'Bloqueado',
  },
  testimonios: {
    verFuente: 'Ver no LinkedIn',
  },
  pages: {
    home: {
      title: 'Arquiteto de soluções cloud e IA',
    },
    contacto: {
      title: 'Contato',
    },
    consultoria: {
      title: 'Consultoria em arquitetura cloud e IA',
    },
    adopcionIa: {
      title: 'Adoção de IA',
    },
    casos: {
      title: 'Casos de sucesso',
    },
    eventos: {
      title: 'Eventos e palestras',
    },
    speaker: {
      title: 'Palestras',
    },
    prensa: {
      title: 'Kit de imprensa',
    },
    cv: {
      title: 'CV · Arquiteto de soluções cloud e IA',
    },
    programasAws: {
      title: 'A AWS pode investir na sua migração',
    },
    productos: {
      title: 'Produtos · Trama AI',
    },
    sobreMi: {
      title: 'Sobre mim',
    },
    noticias: {
      title: 'Notícias de nuvem e IA',
    },
  },
};
