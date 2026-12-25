// Esquema de la base de datos (MariaDB 10.11 en Hostinger, MySQL en Drizzle).
// Solo datos dinámicos: solicitudes de los formularios, suscriptores del boletín y las
// conversaciones de los visitantes con Mei.
// El contenido del sitio vive en las colecciones de src/content.
import { sql } from 'drizzle-orm';
import {
  bigint,
  boolean,
  char,
  datetime,
  index,
  int,
  json,
  mysqlTable,
  smallint,
  text,
  tinyint,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/mysql-core';

/** Formularios del sitio (fichas 03, 07 y 08). Se validan con Zod; en la base es texto. */
export const FORMULARIOS = [
  'general',
  'speaker',
  'prensa',
  'productos',
  'programas-aws',
  'consultoria',
  // Productos, #usar (21 nov 2026): demo de Trama, Ofilix u otro producto.
  'demo',
  // Formulario corto de Nube y Adopción de IA (24 dic 2026): nombre, correo, WhatsApp e interés.
  'rapido',
  // Datos que un visitante deja conversando con Mei (24 dic 2026).
  'mei',
] as const;
export type Formulario = (typeof FORMULARIOS)[number];

export const IDIOMAS = ['es', 'en', 'pt'] as const;
export type Idioma = (typeof IDIOMAS)[number];

export const ESTADOS_SUSCRIPTOR = ['pendiente', 'confirmado', 'baja'] as const;
export type EstadoSuscriptor = (typeof ESTADOS_SUSCRIPTOR)[number];

// MariaDB no acepta `serial AUTO_INCREMENT` (lo que genera serial() de Drizzle): clave explícita.
const clave = () => bigint({ mode: 'number', unsigned: true }).autoincrement().primaryKey();

// La fecha la pone la app, en UTC (25 nov 2026). El DEFAULT de la base queda solo como respaldo:
// CURRENT_TIMESTAMP usa la zona horaria de la sesión, y en Hostinger puede no ser UTC.
const ahora = () =>
  datetime('creado_en', { fsp: 3 })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP(3)`)
    .$defaultFn(() => new Date());

// UTM persistidas hasta el formulario (HU-0.4) y página de origen.
const origen = {
  pagina: varchar({ length: 255 }),
  utmSource: varchar('utm_source', { length: 120 }),
  utmMedium: varchar('utm_medium', { length: 120 }),
  utmCampaign: varchar('utm_campaign', { length: 120 }),
  utmTerm: varchar('utm_term', { length: 120 }),
  utmContent: varchar('utm_content', { length: 120 }),
};

// Prueba de la autorización de datos (Ley 1581): fecha, formulario y versión de la política.
const autorizacion = {
  politicaVersion: varchar('politica_version', { length: 20 }).notNull(),
  autorizadoEn: datetime('autorizado_en', { fsp: 3 }).notNull(),
};

export const solicitudes = mysqlTable(
  'solicitudes',
  {
    id: clave(),
    creadoEn: ahora(),
    formulario: varchar({ length: 30 }).$type<Formulario>().notNull(),
    /** Puerta de entrada de consultoría o etiqueta del router de contacto. */
    puerta: varchar({ length: 60 }),
    idioma: char({ length: 2 }).$type<Idioma>().notNull(),
    /** Lo piden todos los formularios desde el 27 nov 2026; antes la agenda iba sin nombre. */
    nombre: varchar({ length: 120 }),
    email: varchar({ length: 254 }).notNull(),
    /** Teléfono con indicativo ("+57 300 123 4567"), obligatorio desde el 27 nov 2026. */
    whatsapp: varchar({ length: 40 }),
    mensaje: text(),
    /** Campos propios de cada formulario (fecha, ciudad, audiencia, presupuesto…). */
    datos: json().$type<Record<string, string | number | boolean | null>>(),
    ...origen,
    ...autorizacion,
    // Integraciones: el formulario se guarda primero; el CRM y el aviso se reintentan aparte.
    crmPageId: varchar('crm_page_id', { length: 64 }),
    crmSincronizadoEn: datetime('crm_sincronizado_en', { fsp: 3 }),
    avisoEnviadoEn: datetime('aviso_enviado_en', { fsp: 3 }),
    intentos: tinyint({ unsigned: true }).notNull().default(0),
    ultimoError: text('ultimo_error'),
  },
  (t) => [
    index('solicitudes_email_idx').on(t.email),
    index('solicitudes_creado_en_idx').on(t.creadoEn),
  ],
);

export const suscriptores = mysqlTable(
  'suscriptores',
  {
    id: clave(),
    creadoEn: ahora(),
    email: varchar({ length: 254 }).notNull(),
    idioma: char({ length: 2 }).$type<Idioma>().notNull(),
    estado: varchar({ length: 12 }).$type<EstadoSuscriptor>().notNull().default('pendiente'),
    /** SHA-256 del enlace de confirmación o de baja; el token en claro solo viaja en el correo. */
    tokenHash: char('token_hash', { length: 64 }).notNull(),
    confirmadoEn: datetime('confirmado_en', { fsp: 3 }),
    bajaEn: datetime('baja_en', { fsp: 3 }),
    ...origen,
    ...autorizacion,
  },
  (t) => [
    uniqueIndex('suscriptores_email_uq').on(t.email),
    uniqueIndex('suscriptores_token_uq').on(t.tokenHash),
  ],
);

/**
 * Reservas de la llamada gratis de 20 minutos (24 dic 2026). Una reserva empieza sin confirmar y no
 * aparta la hora: la hora se toma cuando la persona abre el enlace que le llega al correo. Así un
 * bot no puede llenar la agenda con correos inventados.
 */
export const reservas = mysqlTable(
  'reservas',
  {
    id: clave(),
    creadoEn: ahora(),
    /** Solicitud con los datos de contacto y la autorización. */
    solicitudId: bigint('solicitud_id', { mode: 'number', unsigned: true }).notNull(),
    email: varchar({ length: 254 }).notNull(),
    nombre: varchar({ length: 120 }).notNull(),
    idioma: char({ length: 2 }).$type<Idioma>().notNull(),
    inicio: datetime({ fsp: 3 }).notNull(),
    /** SHA-256 del enlace de confirmación; el token en claro solo viaja en el correo. */
    tokenHash: char('token_hash', { length: 64 }).notNull(),
    venceEn: datetime('vence_en', { fsp: 3 }).notNull(),
    /** Igual a `inicio` cuando la reserva toma la hora; único, para que nadie más la tome. */
    cupo: datetime({ fsp: 3 }),
    confirmadaEn: datetime('confirmada_en', { fsp: 3 }),
  },
  (t) => [
    uniqueIndex('reservas_token_uq').on(t.tokenHash),
    uniqueIndex('reservas_cupo_uq').on(t.cupo),
    index('reservas_email_idx').on(t.email),
    index('reservas_creado_en_idx').on(t.creadoEn),
  ],
);

export type Reserva = typeof reservas.$inferSelect;

// ─── Mei atiende a los visitantes (Luis, 24 dic 2026) ─────────
// Luis revisa lo que la gente conversa con Mei para corregirla. No se guarda la IP. Las
// conversaciones se borran al cumplir el plazo de la política de datos (src/lib/mei/retencion.ts).

export const ROLES_MEI = ['visitante', 'mei', 'sistema'] as const;
export type RolMei = (typeof ROLES_MEI)[number];

export const REVISIONES_MEI = ['pendiente', 'bien', 'mal'] as const;
export type RevisionMei = (typeof REVISIONES_MEI)[number];

export const meiConversaciones = mysqlTable(
  'mei_conversaciones',
  {
    id: clave(),
    creadoEn: ahora(),
    /** SHA-256 de la clave que guarda el navegador del visitante; en claro no se guarda. */
    claveHash: char('clave_hash', { length: 64 }).notNull(),
    idioma: char({ length: 2 }).$type<Idioma>().notNull(),
    pagina: varchar({ length: 255 }),
    ...autorizacion,
    ultimoMensajeEn: datetime('ultimo_mensaje_en', { fsp: 3 }).notNull(),
    /** Mensajes del visitante, para el máximo por conversación. */
    mensajes: smallint({ unsigned: true }).notNull().default(0),
    modelo: varchar({ length: 60 }),
    // Consumo acumulado de la API, para calcular el costo.
    tokensEntrada: int('tokens_entrada', { unsigned: true }).notNull().default(0),
    tokensSalida: int('tokens_salida', { unsigned: true }).notNull().default(0),
    tokensCacheLeidos: int('tokens_cache_leidos', { unsigned: true }).notNull().default(0),
    tokensCacheEscritos: int('tokens_cache_escritos', { unsigned: true }).notNull().default(0),
    /** La solicitud que dejó el visitante, si dejó sus datos. */
    solicitudId: bigint('solicitud_id', { mode: 'number', unsigned: true }),
    revision: varchar({ length: 10 }).$type<RevisionMei>().notNull().default('pendiente'),
    nota: text(),
    revisadaEn: datetime('revisada_en', { fsp: 3 }),
  },
  (t) => [
    uniqueIndex('mei_conversaciones_clave_uq').on(t.claveHash),
    index('mei_conversaciones_ultimo_idx').on(t.ultimoMensajeEn),
  ],
);

export const meiMensajes = mysqlTable(
  'mei_mensajes',
  {
    id: clave(),
    creadoEn: ahora(),
    conversacionId: bigint('conversacion_id', { mode: 'number', unsigned: true })
      .notNull()
      .references(() => meiConversaciones.id, { onDelete: 'cascade' }),
    rol: varchar({ length: 10 }).$type<RolMei>().notNull(),
    /** Lo que se leyó en el chat. */
    texto: text().notNull(),
    /** Solo Mei: los mensajes tal como los devolvió la API; se reenvían sin cambios. */
    bloques: json().$type<unknown[]>(),
    /** Solo Mei: por qué terminó la respuesta (end_turn, refusal…). */
    fin: varchar({ length: 40 }),
    /** Solo Mei: la pregunta que no supo responder con la información del sitio. */
    duda: text(),
    /** Solo Mei: opinión del visitante sobre la respuesta. */
    opinion: varchar({ length: 4 }).$type<'bien' | 'mal'>(),
  },
  (t) => [
    index('mei_mensajes_conversacion_idx').on(t.conversacionId),
    index('mei_mensajes_creado_en_idx').on(t.creadoEn),
  ],
);

/** Lo que Luis corrige: entra en las instrucciones de Mei en el siguiente mensaje. */
export const meiCorrecciones = mysqlTable('mei_correcciones', {
  id: clave(),
  creadoEn: ahora(),
  conversacionId: bigint('conversacion_id', { mode: 'number', unsigned: true }),
  pregunta: varchar({ length: 500 }).notNull(),
  respuesta: text().notNull(),
  activa: boolean().notNull().default(true),
});

/** Las reglas de Mei. Cada cambio es una fila nueva: vale la última y las demás son el historial. */
export const meiInstrucciones = mysqlTable('mei_instrucciones', {
  id: clave(),
  creadoEn: ahora(),
  texto: text().notNull(),
});

export type ConversacionMei = typeof meiConversaciones.$inferSelect;
export type MensajeMei = typeof meiMensajes.$inferSelect;
export type CorreccionMei = typeof meiCorrecciones.$inferSelect;

export type Solicitud = typeof solicitudes.$inferSelect;
export type NuevaSolicitud = typeof solicitudes.$inferInsert;
export type Suscriptor = typeof suscriptores.$inferSelect;
