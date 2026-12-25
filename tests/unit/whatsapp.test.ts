import { describe, expect, it } from 'vitest';
import { getDictionary } from '../../src/i18n';
import { enlaceDeWhatsapp, mensajeDeWhatsapp } from '../../src/lib/whatsapp';

const textos = getDictionary('es').whatsapp;

describe('mensaje de WhatsApp', () => {
  it('dice de qué página viene la persona y qué quiere', () => {
    expect(mensajeDeWhatsapp(textos, { ruta: 'consultoria' })).toBe(
      'Hola Luis, vengo de tu página de Nube. Quiero hablar de mi caso.',
    );
    expect(mensajeDeWhatsapp(textos, { ruta: 'consultoria', tema: 'migrar' })).toBe(
      'Hola Luis, vengo de tu página de Nube. Quiero hablar sobre migrar.',
    );
    expect(mensajeDeWhatsapp(textos, { ruta: 'casos', caso: 'Glasslake' })).toContain(
      'Vi el caso Glasslake',
    );
  });

  it('incluye el nombre y una frase más, y cabe en la dirección', () => {
    const mensaje = mensajeDeWhatsapp(textos, {
      ruta: 'adopcionIa',
      nombre: 'Ana',
      ademas: 'Armé a Lupe, para soporte.',
    });
    expect(mensaje).toContain('Ana');
    expect(mensaje.endsWith('Armé a Lupe, para soporte.')).toBe(true);
    const url = new URL(enlaceDeWhatsapp('https://wa.me/573000000000', mensaje));
    expect(url.searchParams.get('text')).toBe(mensaje);
  });
});
