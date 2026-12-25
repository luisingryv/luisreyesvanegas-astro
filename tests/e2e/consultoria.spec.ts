import { randomUUID } from 'node:crypto';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const WCAG_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const SUBPAGINAS = [
  ['/es/consultoria/sesion-de-arquitectura', '90 minutos para saber qué hacer con tu nube.'],
  ['/es/consultoria/optimizar-costos', '¿Tu factura de nube crece más rápido que tu negocio?'],
  [
    '/es/consultoria/escalar-infraestructura',
    '¿Vas a multiplicar usuarios y no sabes si tu infraestructura aguanta?',
  ],
  ['/es/consultoria/retainers', 'Un arquitecto de cabecera para tu equipo.'],
] as const;

const mensaje = (href: string | null) => new URL(href!).searchParams.get('text');

test.describe('Nube', () => {
  test('seis problemas, cada uno con su prueba, su servicio y su mensaje de WhatsApp', async ({
    page,
  }) => {
    await page.goto('/es/consultoria');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      '¿Qué necesitas resolver en tu nube?',
    );
    await expect(page.getByRole('tab')).toHaveCount(6);
    const servicios = page.locator('[role="tabpanel"] a:not([data-tema])');
    expect(await servicios.evaluateAll((as) => as.map((a) => a.getAttribute('href')))).toEqual([
      '/es/consultoria/optimizar-costos',
      '/es/consultoria/escalar-infraestructura',
      '/es/programas-aws',
      '/es/programas-aws',
    ]);
    await page.getByRole('tab', { name: 'Programas de AWS' }).click();
    const panel = page.getByRole('tabpanel');
    await expect(panel).toHaveCount(1);
    // La prueba de cada problema está en el texto, no solo en la maqueta.
    await expect(panel).toContainText('US$62.000 en créditos AWS (MAP)');
    await panel.getByRole('link', { name: 'Hablemos de esto' }).click();
    await expect(page).toHaveURL(/#agenda$/);
    expect(
      mensaje(await page.locator('#agenda a[href*="wa.me"]').first().getAttribute('href')),
    ).toBe('Hola Luis, vengo de tu página de Nube. Quiero hablar sobre programas de AWS.');
  });

  test('los problemas se recorren con el teclado y el antes y después con el control', async ({
    page,
  }) => {
    await page.goto('/es/consultoria');
    await page.getByRole('tab', { name: 'Optimizar costos' }).focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('tab', { name: 'Crecer' })).toBeFocused();
    await expect(page.getByRole('tab', { name: 'Crecer' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    const corte = page.getByRole('slider');
    await corte.fill('0');
    await expect(corte).toHaveAttribute('aria-valuetext', 'Antes');
    await corte.fill('1000');
    await expect(corte).toHaveAttribute('aria-valuetext', 'Después');
  });

  test('un caso se abre a pantalla completa y se cierra con Escape o con Atrás', async ({
    page,
  }) => {
    await page.goto('/es/consultoria');
    await expect(page.locator('[data-caso]')).toHaveCount(2);
    const boton = page.getByRole('link', { name: 'Ver el caso UTPN' });
    await expect(boton).toHaveAttribute('href', '/es/casos/utpn');
    await boton.click();
    const detalle = page.getByRole('dialog', { name: 'Una red nacional de peajes' });
    await expect(detalle).toBeVisible();
    await expect(page).toHaveURL(/#caso-utpn$/);
    await expect(detalle.locator('[data-tomas] > li')).toHaveCount(4);
    await detalle.getByRole('button', { name: 'Resultado' }).click();
    await expect(detalle.getByText(/La factura bajó de US\$10\.000/)).toBeVisible();
    expect(
      mensaje(await detalle.getByRole('link', { name: 'Quiero algo así' }).getAttribute('href')),
    ).toContain('Vi el caso UTPN');
    await page.keyboard.press('Escape');
    await expect(detalle).toBeHidden();
    await expect(boton).toBeFocused();
    await boton.click();
    await expect(detalle).toBeVisible();
    await page.goBack();
    await expect(detalle).toBeHidden();
  });

  test('formas de trabajar sin precios, respaldo y puente a Adopción de IA', async ({ page }) => {
    await page.goto('/es/consultoria');
    const formas = page.locator('#formas');
    await expect(formas.locator('h3')).toHaveText(['Una sesión', 'Un proyecto', 'Cada mes']);
    // El único precio publicado es el de la sesión, en el formulario.
    await expect(formas).not.toContainText('US$');
    await expect(formas.getByRole('link', { name: 'Acompañamiento mensual' })).toHaveAttribute(
      'href',
      '/es/consultoria/retainers',
    );
    await expect(page.getByRole('link', { name: 'Conoce a Mei' })).toHaveAttribute(
      'href',
      '/es/consultoria/adopcion-ia',
    );
    await expect(
      page.locator('header a[aria-current="page"]', { hasText: 'Nube' }),
    ).not.toHaveCount(0);
  });

  test('sin JavaScript se leen los seis problemas y los casos llevan a su página', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/es/consultoria');
    for (const ficha of await page.locator('.ficha').all()) await expect(ficha).toBeVisible();
    await page.getByRole('link', { name: 'Ver el caso Glasslake' }).click();
    await expect(page).toHaveURL(/\/es\/casos\/glasslake$/);
    await context.close();
  });

  test('con reducir movimiento los pasos se ven terminados, sin quedarse fijos', async ({
    browser,
  }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/es/consultoria');
    await expect(page.locator('[data-fijo]')).toHaveCSS('position', 'static');
    await page.locator('#pasos').scrollIntoViewIfNeeded();
    await expect(page.locator('#pasos li[data-actual]')).toHaveCount(4);
    await context.close();
  });

  test('el formulario corto guarda el interés, lo elegido y el WhatsApp con indicativo', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'solo escritorio');
    await page.goto('/es/consultoria');
    await page.getByRole('tab', { name: 'Migrar' }).click();
    const form = page.locator('#agenda form');
    await form.getByText('Sesión de arquitectura', { exact: false }).click();
    await form.getByLabel('Nombre').fill('Ana Pérez');
    await form.getByLabel('Correo').fill(`cto-${randomUUID()}@ejemplo.com`);
    await form.getByLabel('País').selectOption('MX');
    await form.getByLabel('WhatsApp').fill('55 1234 5678');
    await form.getByLabel(/Acepto la/).check();
    const peticion = page.waitForRequest((r) => r.url().endsWith('/api/solicitudes'));
    await form.getByRole('button', { name: 'Enviar mis datos' }).click();
    expect((await peticion).postDataJSON()).toMatchObject({
      formulario: 'rapido',
      interes: 'sesion',
      detalle: 'migrar',
      nombre: 'Ana Pérez',
      pais: 'MX',
      telefono: '55 1234 5678',
      acepta: true,
    });
    await expect(page.locator('#formulario-enviado')).toBeVisible();
  });

  test('"Agendar sesión" lleva a la agenda de Consultoría en todo el sitio', async ({ page }) => {
    await page.goto('/es/sobre-mi');
    // En celular el botón está dentro del menú cerrado: se revisa el HTML del header.
    await expect(page.locator('header a', { hasText: 'Agendar sesión' }).first()).toHaveAttribute(
      'href',
      '/es/consultoria#agenda',
    );
  });

  test('sin errores de accesibilidad', async ({ page }) => {
    await page.goto('/es/consultoria');
    const { violations } = await new AxeBuilder({ page }).withTags(WCAG_AA).analyze();
    expect(violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});

test.describe('Subpáginas de Nube', () => {
  for (const [ruta, titulo] of SUBPAGINAS) {
    test(`${ruta} usa la plantilla común`, async ({ page }) => {
      await page.goto(ruta);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(titulo);
      // La flecha es decorativa: el enlace se llama "Nube", como el del submenú.
      await expect(
        page.locator('main').getByRole('link', { name: 'Nube', exact: true }),
      ).toHaveAttribute('href', '/es/consultoria');
      await expect(page.locator('[data-cifra-protagonista] [data-metrica]')).toBeVisible();
      await expect(page.getByRole('link', { name: /Ver el caso completo/ })).toHaveAttribute(
        'href',
        /^\/es\/casos\/(utpn|glasslake)$/,
      );
      await expect(page.locator('main')).not.toContainText('[');
      await expect(page.locator('header a[aria-current]', { hasText: 'Nube' })).not.toHaveCount(0);
    });
  }

  test('textos decididos por Luis: duración y permanencia mínima', async ({ page }) => {
    await page.goto('/es/consultoria/optimizar-costos');
    await expect(page.getByText('Duración: según el tamaño de la cuenta.')).toBeVisible();
    await page.goto('/es/consultoria/retainers');
    await expect(page.getByText('Sí. El acompañamiento mínimo es de 3 meses.')).toBeVisible();
    await expect(page.getByRole('link', { name: /Conoce EvolutecC/ })).toHaveAttribute(
      'href',
      /utm_campaign=retainers/,
    );
  });

  test('sin errores de accesibilidad', async ({ page }) => {
    for (const [ruta] of SUBPAGINAS) {
      await page.goto(ruta);
      const { violations } = await new AxeBuilder({ page }).withTags(WCAG_AA).analyze();
      expect(violations.map((v) => `${ruta} ${v.id}: ${v.help}`)).toEqual([]);
    }
  });
});

test.describe('Adopción de IA', () => {
  test('presenta el avatar sin nombrar herramientas y termina en WhatsApp y formulario', async ({
    page,
  }) => {
    await page.goto('/es/consultoria/adopcion-ia');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Un avatar de IA con la cara de tu empresa',
    );
    await expect(
      page.locator('header a[aria-current="page"]', { hasText: 'Adopción de IA' }),
    ).not.toHaveCount(0);
    // Luis, 24 dic 2026: no se dice con qué está hecho, tampoco en los datos de la página.
    const html = `${await page.title()} ${await page
      .locator('meta[name="description"]')
      .getAttribute('content')} ${await page.locator('main').innerText()}`;
    expect(html).not.toMatch(/claude|anthropic|openai|gpt|gemini/i);
    await expect(page.locator('#contacto a[href*="wa.me"]').first()).toBeVisible();
    await expect(page.locator('#contacto form input[name="formulario"]')).toHaveValue('rapido');
  });

  test('armar un avatar cambia el mensaje de WhatsApp', async ({ page }) => {
    await page.goto('/es/consultoria/adopcion-ia');
    await page.locator('#crea').getByLabel('Nombre').fill('Lupe');
    await expect
      .poll(async () =>
        mensaje(await page.locator('#contacto a[href*="wa.me"]').first().getAttribute('href')),
      )
      .toContain('Lupe');
  });

  // Luis, 24 dic 2026: la sección se queda en la pantalla hasta terminar, como en Nube.
  test('las secciones por pasos no se van hasta terminar', async ({ page }) => {
    await page.goto('/es/consultoria/adopcion-ia');
    const alAvance = (id: string, k: number) =>
      page.evaluate(
        ([id, k]) => {
          const tramo = document.querySelector<HTMLElement>(`#${id} [data-recorrido]`)!;
          const largo = tramo.offsetHeight - (tramo.firstElementChild as HTMLElement).offsetHeight;
          const top = tramo.getBoundingClientRect().top + scrollY + largo * Number(k);
          scrollTo({ top, behavior: 'instant' });
        },
        [id, k] as const,
      );
    for (const [id, marca, pasos] of [
      ['trabaja', 'data-ahora', 5],
      ['camino', 'data-actual', 4],
    ] as const) {
      const titulo = page.locator(`#${id} h2`);
      for (let i = 0; i < pasos; i++) {
        await alAvance(id, (i + 0.4) / (pasos - 0.1));
        await expect(titulo).toBeInViewport({ ratio: 1 });
        await expect(page.locator(`#${id} ol > li`).nth(i)).toHaveAttribute(marca, '');
      }
    }
  });

  test('la persona autoriza y queda registrado; otra área empieza de nuevo', async ({ page }) => {
    await page.goto('/es/consultoria/adopcion-ia');
    const pasos = page.locator('#trabaja ol > li');
    // Con el teclado: la página va sola hasta el paso del permiso.
    await page.getByRole('button', { name: 'Autorizar' }).focus();
    await expect(pasos.nth(3)).toHaveAttribute('data-ahora', '');
    await page.keyboard.press('Enter');
    await expect(pasos.nth(4)).toHaveAttribute('data-ahora', '');
    await expect(pasos.nth(4)).toContainText('Transporte reservado. Lo autorizaste tú.');
    await page.getByRole('button', { name: 'Soporte' }).click();
    await expect(pasos.nth(0)).toHaveAttribute('data-ahora', '');
    await expect(pasos.nth(0)).toContainText('garantía');
    await expect(pasos.nth(4)).toContainText('Aquí queda lo que decidas.');
  });

  test('con reducir movimiento los pasos se ven completos, sin quedarse fijos', async ({
    browser,
  }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/es/consultoria/adopcion-ia');
    for (const fijo of await page.locator('[data-fijo]').all()) {
      await expect(fijo).toHaveCSS('position', 'static');
    }
    await page.locator('#trabaja').scrollIntoViewIfNeeded();
    await expect(page.locator('#trabaja li[data-falta]')).toHaveCount(0);
    await context.close();
  });

  test('sin errores de accesibilidad', async ({ page }) => {
    await page.goto('/es/consultoria/adopcion-ia');
    const { violations } = await new AxeBuilder({ page }).withTags(WCAG_AA).analyze();
    expect(violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });

  test('las seis páginas están en el sitemap', async ({ request, isMobile }) => {
    test.skip(isMobile, 'solo escritorio');
    const xml = await (await request.get('/sitemap.xml')).text();
    for (const ruta of [
      '/es/consultoria',
      '/es/consultoria/adopcion-ia',
      ...SUBPAGINAS.map(([r]) => r),
    ]) {
      expect(xml).toContain(`<loc>https://luisreyesvanegas.com${ruta}</loc>`);
    }
  });
});

test.describe('Consultoría · motion', () => {
  test('subpágina: la cifra protagonista cuenta hasta su valor final', async ({ page }) => {
    await page.goto('/es/consultoria/escalar-infraestructura');
    const cifra = page.locator('[data-cifra-protagonista] [data-metrica]');
    await cifra.scrollIntoViewIfNeeded();
    await expect(cifra).not.toHaveText('US$62.000', { timeout: 1500 });
    await expect(cifra).toHaveText('US$62.000', { timeout: 4000 });
  });
});
