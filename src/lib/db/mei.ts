// Conversaciones de los visitantes con Mei: guardar, retomar, revisar y borrar.
import { randomBytes } from 'node:crypto';
import {
  and,
  asc,
  count,
  desc,
  eq,
  exists,
  gte,
  inArray,
  isNotNull,
  lt,
  or,
  sql,
} from 'drizzle-orm';
import {
  meiConversaciones,
  meiCorrecciones,
  meiInstrucciones,
  meiMensajes,
  type ConversacionMei,
  type CorreccionMei,
  type Idioma,
  type MensajeMei,
  type RevisionMei,
  type RolMei,
} from '../../../db/schema';
import type { Db } from './cliente';
import { hashToken } from './suscriptores';

export interface Consumo {
  entrada: number;
  salida: number;
  cacheLeidos: number;
  cacheEscritos: number;
}

export async function crearConversacion(
  db: Db,
  datos: { idioma: Idioma; pagina: string | null; politicaVersion: string; ahora: Date },
): Promise<{ clave: string; conversacion: ConversacionMei }> {
  const clave = randomBytes(24).toString('base64url');
  const [fila] = await db
    .insert(meiConversaciones)
    .values({
      creadoEn: datos.ahora,
      claveHash: hashToken(clave),
      idioma: datos.idioma,
      pagina: datos.pagina,
      politicaVersion: datos.politicaVersion,
      autorizadoEn: datos.ahora,
      ultimoMensajeEn: datos.ahora,
    })
    .$returningId();
  const conversacion = await db.query.meiConversaciones.findFirst({
    where: eq(meiConversaciones.id, fila!.id),
  });
  return { clave, conversacion: conversacion! };
}

export async function buscarConversacion(
  db: Db,
  clave: string,
): Promise<ConversacionMei | undefined> {
  return db.query.meiConversaciones.findFirst({
    where: eq(meiConversaciones.claveHash, hashToken(clave)),
  });
}

export async function mensajesDe(db: Db, conversacionId: number): Promise<MensajeMei[]> {
  return db
    .select()
    .from(meiMensajes)
    .where(eq(meiMensajes.conversacionId, conversacionId))
    .orderBy(asc(meiMensajes.id));
}

export async function guardarMensaje(
  db: Db,
  conversacionId: number,
  mensaje: {
    rol: RolMei;
    texto: string;
    bloques?: unknown[] | null;
    fin?: string | null;
    duda?: string | null;
  },
  ahora: Date,
): Promise<number> {
  const [fila] = await db
    .insert(meiMensajes)
    .values({ ...mensaje, conversacionId, creadoEn: ahora })
    .$returningId();
  await db
    .update(meiConversaciones)
    .set({
      ultimoMensajeEn: ahora,
      ...(mensaje.rol === 'visitante' && { mensajes: sql`${meiConversaciones.mensajes} + 1` }),
      // Si la conversación sigue después de revisada, vuelve a la lista de pendientes.
      ...(mensaje.rol === 'visitante' && { revision: 'pendiente' as const }),
    })
    .where(eq(meiConversaciones.id, conversacionId));
  return fila!.id;
}

export async function sumarConsumo(
  db: Db,
  conversacionId: number,
  modelo: string,
  consumo: Consumo,
): Promise<void> {
  const c = meiConversaciones;
  await db
    .update(c)
    .set({
      modelo,
      tokensEntrada: sql`${c.tokensEntrada} + ${consumo.entrada}`,
      tokensSalida: sql`${c.tokensSalida} + ${consumo.salida}`,
      tokensCacheLeidos: sql`${c.tokensCacheLeidos} + ${consumo.cacheLeidos}`,
      tokensCacheEscritos: sql`${c.tokensCacheEscritos} + ${consumo.cacheEscritos}`,
    })
    .where(eq(c.id, conversacionId));
}

/** Mensajes de visitantes desde una fecha: el tope diario se cuenta sobre lo que se le pregunta. */
export async function contarPreguntasDesde(db: Db, desde: Date): Promise<number> {
  const [fila] = await db
    .select({ total: count() })
    .from(meiMensajes)
    .where(and(eq(meiMensajes.rol, 'visitante'), gte(meiMensajes.creadoEn, desde)));
  return fila?.total ?? 0;
}

export async function enlazarSolicitud(
  db: Db,
  conversacionId: number,
  solicitudId: number,
): Promise<void> {
  await db
    .update(meiConversaciones)
    .set({ solicitudId })
    .where(eq(meiConversaciones.id, conversacionId));
}

/** Opinión del visitante sobre la respuesta número n de Mei (1 es la primera). */
export async function opinar(
  db: Db,
  conversacionId: number,
  n: number,
  opinion: 'bien' | 'mal',
): Promise<boolean> {
  const [fila] = await db
    .select({ id: meiMensajes.id })
    .from(meiMensajes)
    .where(and(eq(meiMensajes.conversacionId, conversacionId), eq(meiMensajes.rol, 'mei')))
    .orderBy(asc(meiMensajes.id))
    .limit(1)
    .offset(n - 1);
  if (!fila) return false;
  await db.update(meiMensajes).set({ opinion }).where(eq(meiMensajes.id, fila.id));
  return true;
}

// ─── Revisión de Luis ─────────────────────────────────────────

export type FiltroRevision = RevisionMei | 'todas' | 'alertas';

/** De la más reciente a la más antigua. «alertas»: el visitante opinó mal o Mei no supo responder. */
export async function listarConversaciones(
  db: Db,
  { filtro, limite, antesDe }: { filtro: FiltroRevision; limite: number; antesDe?: number },
): Promise<(ConversacionMei & { lista: MensajeMei[] })[]> {
  const conAlerta = exists(
    db
      .select({ uno: sql`1` })
      .from(meiMensajes)
      .where(
        and(
          eq(meiMensajes.conversacionId, meiConversaciones.id),
          or(
            eq(meiMensajes.opinion, 'mal'),
            isNotNull(meiMensajes.duda),
            eq(meiMensajes.fin, 'refusal'),
          ),
        ),
      ),
  );
  const conversaciones = await db
    .select()
    .from(meiConversaciones)
    .where(
      and(
        filtro === 'alertas'
          ? and(eq(meiConversaciones.revision, 'pendiente'), conAlerta)
          : filtro === 'todas'
            ? undefined
            : eq(meiConversaciones.revision, filtro),
        antesDe ? lt(meiConversaciones.id, antesDe) : undefined,
      ),
    )
    .orderBy(desc(meiConversaciones.id))
    .limit(limite);
  if (conversaciones.length === 0) return [];
  const mensajes = await db
    .select()
    .from(meiMensajes)
    .where(
      inArray(
        meiMensajes.conversacionId,
        conversaciones.map((c) => c.id),
      ),
    )
    .orderBy(asc(meiMensajes.id));
  return conversaciones.map((c) => ({
    ...c,
    lista: mensajes.filter((m) => m.conversacionId === c.id),
  }));
}

export async function revisarConversacion(
  db: Db,
  id: number,
  revision: RevisionMei,
  nota: string | null,
  ahora: Date,
): Promise<boolean> {
  const [r] = await db
    .update(meiConversaciones)
    .set({ revision, nota, revisadaEn: revision === 'pendiente' ? null : ahora })
    .where(eq(meiConversaciones.id, id));
  return r.affectedRows === 1;
}

/** Borra la conversación y sus mensajes (derecho de supresión, Ley 1581). */
export async function borrarConversacion(db: Db, id: number): Promise<boolean> {
  const [r] = await db.delete(meiConversaciones).where(eq(meiConversaciones.id, id));
  return r.affectedRows === 1;
}

/** Borra las conversaciones sin actividad desde la fecha dada. */
export async function borrarConversacionesAntesDe(db: Db, fecha: Date): Promise<number> {
  const [r] = await db
    .delete(meiConversaciones)
    .where(lt(meiConversaciones.ultimoMensajeEn, fecha));
  return r.affectedRows;
}

// ─── Correcciones ─────────────────────────────────────────────

export async function correccionesActivas(db: Db, limite: number): Promise<CorreccionMei[]> {
  const ultimas = await db
    .select()
    .from(meiCorrecciones)
    .where(eq(meiCorrecciones.activa, true))
    .orderBy(desc(meiCorrecciones.id))
    .limit(limite);
  return ultimas.reverse();
}

export async function listarCorrecciones(db: Db): Promise<CorreccionMei[]> {
  return db.select().from(meiCorrecciones).orderBy(desc(meiCorrecciones.id)).limit(200);
}

export async function guardarCorreccion(
  db: Db,
  datos: { pregunta: string; respuesta: string; conversacionId: number | null },
): Promise<number> {
  const [fila] = await db.insert(meiCorrecciones).values(datos).$returningId();
  return fila!.id;
}

export async function activarCorreccion(db: Db, id: number, activa: boolean): Promise<boolean> {
  const existe = await db.query.meiCorrecciones.findFirst({ where: eq(meiCorrecciones.id, id) });
  if (!existe) return false;
  await db.update(meiCorrecciones).set({ activa }).where(eq(meiCorrecciones.id, id));
  return true;
}

// ─── Instrucciones ────────────────────────────────────────────

/** Las reglas vigentes; sin ellas Mei no atiende. */
export async function instruccionesVigentes(db: Db): Promise<string | null> {
  const [fila] = await db
    .select({ texto: meiInstrucciones.texto })
    .from(meiInstrucciones)
    .orderBy(desc(meiInstrucciones.id))
    .limit(1);
  return fila?.texto ?? null;
}

export async function guardarInstrucciones(db: Db, texto: string): Promise<number> {
  const [fila] = await db.insert(meiInstrucciones).values({ texto }).$returningId();
  return fila!.id;
}
