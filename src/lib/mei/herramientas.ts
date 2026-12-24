// Las dos únicas herramientas de Mei. Ninguna lee ni cambia nada por su cuenta: una abre el
// formulario de contacto en el chat (lo envía la persona) y la otra anota lo que no supo responder.
import type Anthropic from '@anthropic-ai/sdk';
import { z } from 'astro/zod';
import { PAISES } from '../formularios/paises';

const opcional = (max: number) =>
  z.preprocess((v) => (v === null || v === '' ? undefined : v), z.string().max(max).optional());

export const entradaContacto = z.object({
  resumen: z.string().trim().min(5).max(1500),
  nombre: opcional(120),
  correo: opcional(254),
  telefono: opcional(24),
  pais: z
    .preprocess((v) => (v === null || v === '' ? undefined : v), z.enum(PAISES).optional())
    .catch(undefined),
});
export type DatosContacto = z.infer<typeof entradaContacto>;

export const entradaDuda = z.object({ pregunta: z.string().trim().min(3).max(500) });

export const HERRAMIENTAS: Anthropic.Beta.Messages.BetaTool[] = [
  {
    name: 'anotar_duda',
    description:
      'Anota para Luis una pregunta sobre él, sus servicios o sus productos que no puedes responder con la información del sitio. Úsala antes de decirle a la persona que no tienes ese dato. No la uses para temas ajenos al sitio.',
    eager_input_streaming: true,
    input_schema: {
      type: 'object',
      properties: {
        pregunta: {
          type: 'string',
          description: 'La pregunta en una frase, sin datos personales de quien la hizo.',
        },
      },
      required: ['pregunta'],
      additionalProperties: false,
    },
  },
  {
    name: 'mostrar_contacto',
    description:
      'Abre en el chat el formulario para que la persona le envíe sus datos a Luis. Úsala cuando quiera hablar con él, agendar, cotizar, invitarlo o que revise su caso. La persona completa, acepta la política de datos y envía.',
    eager_input_streaming: true,
    input_schema: {
      type: 'object',
      properties: {
        resumen: {
          type: 'string',
          description:
            'Lo que la persona necesita, en primera persona y en su idioma, en una a tres frases. Solo lo que dijo.',
        },
        nombre: { type: 'string', description: 'Si ya lo dijo.' },
        correo: { type: 'string', description: 'Si ya lo dijo.' },
        telefono: { type: 'string', description: 'Si ya lo dijo, sin el indicativo del país.' },
        pais: {
          type: 'string',
          description: 'Código ISO de dos letras del país del teléfono, si se sabe. Ejemplo: CO.',
        },
      },
      required: ['resumen'],
      additionalProperties: false,
    },
  },
];
