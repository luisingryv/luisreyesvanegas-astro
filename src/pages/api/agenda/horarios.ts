// GET /api/agenda/horarios: horas libres para la llamada gratis. No dice qué tiene Luis ni quién
// reservó, solo las horas que se pueden pedir. Se guarda un minuto para no llamar a Google en
// cada visita; la hora se vuelve a revisar al pedirla y al confirmarla.
import type { APIRoute } from 'astro';
import { getAgenda } from '../../../lib/agenda';
import { cuposLibres } from '../../../lib/agenda/reservas';
import { getDb } from '../../../lib/db';

export const prerender = false;

const VIGENCIA = 60_000;
let guardado: { hasta: number; cupos: Promise<string[]> } | undefined;

const responder = (cuerpo: { activa: boolean; cupos: string[] }) =>
  Response.json(cuerpo, { headers: { 'Cache-Control': 'no-store' } });

export const GET: APIRoute = async () => {
  const agenda = getAgenda();
  if (!agenda) return responder({ activa: false, cupos: [] });
  if (!guardado || guardado.hasta < Date.now()) {
    guardado = {
      hasta: Date.now() + VIGENCIA,
      cupos: cuposLibres({ db: getDb(), calendario: agenda.calendario }).then((cupos) =>
        cupos.map((c) => c.toISOString()),
      ),
    };
  }
  try {
    return responder({ activa: true, cupos: await guardado.cupos });
  } catch (error) {
    guardado = undefined;
    console.error('[agenda] no se pudieron leer las horas:', (error as Error).message);
    return responder({ activa: false, cupos: [] });
  }
};
