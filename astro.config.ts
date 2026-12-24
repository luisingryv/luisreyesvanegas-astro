import { defineConfig, envField } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import node from '@astrojs/node';

export default defineConfig({
  site: 'https://luisreyesvanegas.com',
  output: 'server',

  adapter: node({
    mode: 'standalone',
  }),

  integrations: [react()],

  // Detrás del proxy de Hostinger: confía en X-Forwarded-Host/Proto solo para el dominio
  // del sitio, para que la verificación de origen de los formularios vea https://.
  security: {
    checkOrigin: true,
    allowedDomains: [
      { hostname: 'luisreyesvanegas.com', protocol: 'https' },
      { hostname: 'www.luisreyesvanegas.com', protocol: 'https' },
    ],
  },

  env: {
    schema: {
      CALENDAR_BOOKING_URL: envField.string({
        context: 'server',
        access: 'public',
        optional: true,
        url: true,
      }),
      // WhatsApp corporativo (se muestra en Home y Contacto cuando Luis lo entregue).
      WHATSAPP_NUMERO: envField.string({ context: 'server', access: 'public', optional: true }),
      // Integraciones del formulario (T-407). Mientras falten, quedan desactivadas y las
      // solicitudes se guardan pendientes en la base.
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      AVISO_CORREO_DESTINO: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
      }),
      AVISO_CORREO_REMITENTE: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
      }),
      NOTION_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      NOTION_DATABASE_ID_CONTACTS: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
      }),
      // Token del cron de Hostinger para /api/tareas/sincronizar.
      TAREAS_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Cloudflare Turnstile, antispam de los formularios (pedido de Luis, 21 nov 2026). Sin
      // las dos llaves queda apagado: siguen el campo trampa y el límite por correo.
      TURNSTILE_SITE_KEY: envField.string({ context: 'client', access: 'public', optional: true }),
      TURNSTILE_SECRET_KEY: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
      }),
      // Agenda de la llamada gratis (24 dic 2026). Las crea scripts/agenda/conectar-google.mjs.
      // Si falta una, o las llaves de Turnstile, el formulario sigue igual pero sin elegir hora.
      GOOGLE_CLIENTE_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      GOOGLE_CLIENTE_SECRETO: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
      }),
      GOOGLE_TOKEN_RENOVACION: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
      }),
      GOOGLE_CALENDARIO_LLAMADAS: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
      }),
      // Mei atiende a los visitantes (24 dic 2026). Sin ANTHROPIC_API_KEY queda apagada y el chat
      // ofrece WhatsApp y el formulario.
      ANTHROPIC_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      MEI_MODELO: envField.enum({
        context: 'server',
        access: 'secret',
        optional: true,
        values: ['claude-opus-5-6', 'claude-sonnet-5-6', 'claude-haiku-5-5'],
      }),
      MEI_LIMITE_DIARIO: envField.number({
        context: 'server',
        access: 'secret',
        optional: true,
        int: true,
        min: 0,
      }),
      // Token para leer y corregir las conversaciones desde el portal (/api/mei/revision).
      MEI_TOKEN_REVISION: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Solo pruebas automáticas: dirección del servidor de mentira.
      MEI_BASE_URL: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
        url: true,
      }),
      // Opcional: las páginas estáticas no la necesitan; getDb() avisa si falta.
      DATABASE_URL: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
      }),
    },
  },

  vite: {
    plugins: [tailwindcss()],
    build: {
      // Astro incrusta en el HTML las hojas de estilo menores a este límite (inlineStylesheets:
      // 'auto'). Con 10 KiB, los CSS pequeños de cada página y de los componentes compartidos
      // (cierre con logo 3D, galerías) van dentro del HTML y no suman peticiones que bloquean
      // la primera pintura; el CSS común sigue aparte, en caché (21 nov 2026, Lighthouse).
      assetsInlineLimit: 10 * 1024,
    },
  },
});
