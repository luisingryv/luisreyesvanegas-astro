import { expect, test } from '@playwright/test';

// Sin ANTHROPIC_API_KEY, como en este servidor de pruebas, Mei está apagada. La conversación se
// prueba en tests/db/mei.test.ts con una API de mentira.
test.describe('API de Mei', () => {
  test.skip(({ isMobile }) => isMobile, 'La API es igual en todos los tamaños.');

  test('sin llave dice que está apagada y no recibe mensajes', async ({ request }) => {
    expect(await (await request.get('/api/mei')).json()).toEqual({ activa: false });
    const r = await request.post('/api/mei', { data: { mensaje: 'Hola' } });
    expect(r.status()).toBe(503);
    expect(await r.json()).toEqual({ ok: false, motivo: 'apagada' });
  });

  test('la revisión pide el token', async ({ request }) => {
    expect((await request.get('/api/mei/revision')).status()).toBe(401);
    const r = await request.post('/api/mei/revision', {
      headers: { authorization: 'Bearer ' },
      data: { accion: 'borrar', id: 1 },
    });
    expect(r.status()).toBe(401);
  });

  test('el contacto y la opinión piden una conversación que exista', async ({ request }) => {
    const clave = 'x'.repeat(32);
    const contacto = await request.post('/api/mei/contacto', { data: { clave, mensaje: 'Hola' } });
    expect(contacto.status()).toBe(404);
    const opinion = await request.post('/api/mei/opinion', {
      data: { clave, n: 1, opinion: 'mal' },
    });
    expect(opinion.status()).toBe(404);
    const sinClave = await request.post('/api/mei/opinion', { data: { n: 1, opinion: 'mal' } });
    expect(sinClave.status()).toBe(400);
  });
});
