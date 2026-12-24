import { expect, test } from '@playwright/test';

// Mei en el atajo de contacto (Luis, 24 dic 2026): saluda, invita pocas veces y abre su panel.
const globo = '[data-globo][data-a-la-vista]';

test.describe('Mei en el atajo', () => {
  test('saluda al entrar y al tocar el globito se abre su panel', async ({ page }) => {
    await page.goto('/es');
    await expect(page.locator(globo)).toContainText('¿Puedo ayudarte con algo?', {
      timeout: 15_000,
    });
    await page.locator('[data-globo-texto]').click();
    const panel = page.getByRole('dialog', { name: 'Hola, soy Mei' });
    await expect(panel).toBeVisible();
    await expect(page.locator(globo)).toHaveCount(0);
    await expect(panel.getByRole('link', { name: 'Dejar mis datos' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
  });

  test('en otra página pregunta por lo de esa página, y si lo cierran no insiste', async ({
    page,
  }) => {
    await page.clock.install();
    await page.goto('/es');
    await page.evaluate(() =>
      sessionStorage.setItem(
        'mei-globitos',
        JSON.stringify({ dichos: 1, ultimo: 0, callada: false }),
      ),
    );
    await page.goto('/es/consultoria');
    await expect(page.locator(globo)).toHaveCount(0);
    await page.clock.fastForward(20_000);
    await expect(page.locator(globo)).toContainText('¿Quieres saber más de la consultoría?');
    await page.getByRole('button', { name: 'Cerrar el mensaje de Mei' }).click();
    await page.clock.fastForward(120_000);
    await expect(page.locator(globo)).toHaveCount(0);
    await page.goto('/es/casos');
    await page.clock.fastForward(120_000);
    await expect(page.locator(globo)).toHaveCount(0);
  });

  test('el WhatsApp de cada página lleva su propio mensaje', async ({ page }) => {
    const casos = [
      ['/es', 'Hola Luis'],
      ['/es/consultoria', 'Nube'],
      ['/es/consultoria/adopcion-ia', 'Adopción de IA'],
      ['/es/casos/glasslake', 'Glasslake'],
    ] as const;
    const mensajes = new Set<string>();
    for (const [ruta, parte] of casos) {
      await page.goto(ruta);
      const href = await page.locator('[data-atajo] a[href*="wa.me"]').getAttribute('href');
      const texto = new URL(href!).searchParams.get('text')!;
      expect(texto).toContain(parte);
      mensajes.add(texto);
    }
    expect(mensajes.size).toBe(casos.length);
  });
});
