import { fileURLToPath } from 'node:url';
import { sql } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/mysql2/migrator';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Calendario, Cita } from '../../src/lib/agenda/google';
import type { Intervalo } from '../../src/lib/agenda/horario';
import {
  confirmarReserva,
  cuposLibres,
  pedirReserva,
  TOPE_DIARIO,
} from '../../src/lib/agenda/reservas';
import { crearDb } from '../../src/lib/db/cliente';

const url = process.env.DATABASE_URL_TEST;
if (!url || !/_test(\?|$)/.test(url)) throw new Error('DATABASE_URL_TEST debe apuntar a *_test.');
const { db, cerrar } = crearDb(url);

const AHORA = new Date('2026-12-24T20:00:00Z');
const LUNES_10 = new Date('2026-12-28T15:00:00Z');
const LUNES_1020 = new Date('2026-12-28T15:20:00Z');
const textos = () => ({ titulo: 'Llamada', detalle: 'Detalle' });

const calendarioFalso = (ocupados: Intervalo[] = []) => {
  const citas: Cita[] = [];
  const calendario: Calendario = {
    ocupados: async () => ocupados,
    crearCita: vi.fn(async (cita: Cita) => {
      citas.push(cita);
      return { meet: null };
    }),
  };
  return { calendario, citas };
};

let token = '';
const pedir = (email: string, inicio = LUNES_10, ahora = AHORA) =>
  pedirReserva({ solicitudId: 1, email, nombre: 'Ana', idioma: 'es' }, inicio, {
    db,
    ahora: () => ahora,
    enviar: async (correo) => {
      token = correo.token;
      return true;
    },
  });
const confirmar = (t: string, calendario: Calendario, ahora = AHORA) =>
  confirmarReserva(t, { db, calendario, ahora: () => ahora }, textos);

beforeAll(async () => {
  await migrate(db, {
    migrationsFolder: fileURLToPath(new URL('../../db/migraciones', import.meta.url)),
  });
});
beforeEach(async () => {
  await db.execute(sql`TRUNCATE TABLE reservas`);
});
afterAll(() => cerrar());

describe('reserva de la llamada gratis', () => {
  it('pedir la hora no la aparta: solo se toma al confirmar', async () => {
    const { calendario, citas } = calendarioFalso();
    const libre = async () =>
      (await cuposLibres({ db, calendario, ahora: () => AHORA })).some(
        (c) => c.getTime() === LUNES_10.getTime(),
      );
    expect(await pedir('ana@ejemplo.com')).toBe('correo');
    expect(citas).toHaveLength(0);
    expect(await libre()).toBe(true);

    expect(await confirmar(token, calendario)).toBe('confirmada');
    expect(citas).toHaveLength(1);
    expect(citas[0]).toMatchObject({ inicio: LUNES_10, fin: LUNES_1020 });
    expect(citas[0]!.id).toMatch(/^[0-9a-f]{64}$/);
    expect(await libre()).toBe(false);
  });

  it('abrir dos veces el mismo enlace no crea dos citas', async () => {
    const { calendario, citas } = calendarioFalso();
    await pedir('ana@ejemplo.com');
    await confirmar(token, calendario);
    expect(await confirmar(token, calendario)).toBe('confirmada');
    expect(citas).toHaveLength(1);
  });

  it('dos personas que confirman la misma hora al tiempo: solo una la toma', async () => {
    const { calendario, citas } = calendarioFalso();
    await pedir('ana@ejemplo.com');
    const deAna = token;
    await pedir('beto@ejemplo.com');
    const r = await Promise.all([confirmar(deAna, calendario), confirmar(token, calendario)]);
    expect(r.sort()).toEqual(['confirmada', 'ocupado']);
    expect(citas).toHaveLength(1);
  });

  it('no confirma si Luis ya tiene algo a esa hora', async () => {
    const { calendario, citas } = calendarioFalso([{ inicio: LUNES_10, fin: LUNES_1020 }]);
    await pedir('ana@ejemplo.com');
    expect(await confirmar(token, calendario)).toBe('ocupado');
    expect(citas).toHaveLength(0);
  });

  it('una persona solo puede tener una llamada pendiente', async () => {
    const { calendario } = calendarioFalso();
    await pedir('ana@ejemplo.com');
    const primera = token;
    await pedir('ANA@ejemplo.com', LUNES_1020);
    expect(await confirmar(primera, calendario)).toBe('confirmada');
    expect(await confirmar(token, calendario)).toBe('ya-tiene');
    expect(await pedir('ana@ejemplo.com', LUNES_1020)).toBe('ya-tiene');
  });

  it('el enlace vence al día siguiente, y un enlace inventado no sirve', async () => {
    const { calendario } = calendarioFalso();
    await pedir('ana@ejemplo.com');
    const manana = new Date(AHORA.getTime() + 24 * 60 * 60 * 1000);
    expect(await confirmar(token, calendario, manana)).toBe('vencido');
    expect(await confirmar('x'.repeat(43), calendario)).toBe('vencido');
  });

  it('hay un tope de correos de confirmación al día', async () => {
    for (let i = 0; i < TOPE_DIARIO; i++) await pedir(`p${i}@ejemplo.com`);
    expect(await pedir('otra@ejemplo.com')).toBe('tope');
  });

  it('si Google falla al crear la cita, la persona puede volver a intentarlo', async () => {
    const { calendario, citas } = calendarioFalso();
    vi.mocked(calendario.crearCita).mockRejectedValueOnce(new Error('Google 500'));
    const consola = vi.spyOn(console, 'error').mockImplementation(() => {});
    await pedir('ana@ejemplo.com');
    expect(await confirmar(token, calendario)).toBe('no-disponible');
    expect(await confirmar(token, calendario)).toBe('confirmada');
    expect(citas).toHaveLength(1);
    consola.mockRestore();
  });
});
