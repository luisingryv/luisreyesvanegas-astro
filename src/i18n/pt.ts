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
  header: {
    cta: 'Agendar sessão',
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
      adopcionIa: 'Adoção de IA com Claude',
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
    errores: {
      requerido: 'Preencha este campo.',
      invalido: 'Revise este dado.',
      emailInvalido: 'Escreva um e-mail válido, como nome@empresa.com.',
      muyCorto: 'Escreva pelo menos {min} caracteres.',
      muyLargo: 'É longo demais.',
      debeAceptar: 'Para enviar a mensagem, aceite a política de privacidade.',
    },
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
      title: 'Adoção de IA com Claude',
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
