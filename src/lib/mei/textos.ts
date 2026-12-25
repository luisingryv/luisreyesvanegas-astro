// Lo que Mei dice cuando la respuesta no llega de la API: siempre lleva a la persona a otro camino.
import type { Idioma } from '../../../db/schema';

export const RESPALDO: Record<Idioma, { rechazo: string; contacto: string; vacio: string }> = {
  es: {
    rechazo:
      'Con eso no te puedo ayudar aquí. Si quieres hablar del trabajo de Luis o de lo que necesitas en la nube o con IA, cuéntame.',
    contacto:
      'Te abrí el formulario aquí abajo. Revisa el resumen, completa tus datos y envíalo: le llega directo a Luis.',
    vacio: 'No logré responderte bien. ¿Me lo cuentas de otra forma?',
  },
  en: {
    rechazo:
      "I can't help with that here. If you'd like to talk about Luis's work or what you need in the cloud or with AI, tell me.",
    contacto:
      'I opened the form below. Check the summary, fill in your details and send it: it goes straight to Luis.',
    vacio: "I couldn't answer that properly. Could you put it another way?",
  },
  pt: {
    rechazo:
      'Com isso não posso ajudar aqui. Se quiser falar do trabalho do Luis ou do que você precisa na nuvem ou com IA, me conte.',
    contacto:
      'Abri o formulário aqui embaixo. Revise o resumo, preencha seus dados e envie: chega direto ao Luis.',
    vacio: 'Não consegui responder bem. Pode me contar de outra forma?',
  },
};
