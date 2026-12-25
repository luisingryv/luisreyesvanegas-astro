// Arma las instrucciones de Mei: sus reglas, la información del sitio (conocimiento.ts) y las
// correcciones de Luis. El texto es el mismo mientras nada cambie, para que la API lo guarde en
// caché; lo de cada visita (página, fecha) va aparte.
// Las reglas no están en el código porque el repositorio es público: viven en la base
// (mei_instrucciones) y Luis las cambia por /api/mei/revision sin publicar el sitio.

export interface Correccion {
  pregunta: string;
  respuesta: string;
}

const limpiar = (texto: string) => texto.replace(/[<>]/g, '').trim();

export function instruccionesDeMei(
  reglas: string,
  conocimiento: string,
  correcciones: Correccion[],
): string {
  const lista =
    correcciones.length === 0
      ? 'Todavía no hay.'
      : correcciones
          .map(
            (c) => `- Si preguntan: ${limpiar(c.pregunta)}\n  Respondes: ${limpiar(c.respuesta)}`,
          )
          .join('\n');
  return `${reglas.trim()}

<informacion_del_sitio>
${conocimiento.trim()}
</informacion_del_sitio>

<correcciones_de_luis>
${lista}
</correcciones_de_luis>`;
}

/** Lo que cambia en cada visita. Va como aviso del sitio después del primer mensaje. */
export function contextoDeLaVisita({
  pagina,
  idioma,
  fecha,
}: {
  pagina: string;
  idioma: string;
  fecha: Date;
}): string {
  const dia = new Intl.DateTimeFormat('es-CO', {
    dateStyle: 'long',
    timeZone: 'America/Bogota',
  }).format(fecha);
  return `Aviso del sitio: hoy es ${dia}. La persona abrió el chat en la página «${pagina}», en ${NOMBRE_IDIOMA[idioma] ?? 'español'}.`;
}

/** La persona llegó por un globito: sin esto, un «sí» suelto no se entiende. */
export const avisoDelGlobo = (frase: string) =>
  `Aviso del sitio: antes de este mensaje le mostraste a la persona esta invitación: «${frase}». Si contesta algo corto, como «sí», responde a eso.`;

const NOMBRE_IDIOMA: Record<string, string> = { es: 'español', en: 'inglés', pt: 'portugués' };

export const AVISO_CONTACTO_ENVIADO =
  'Aviso del sitio: la persona envió el formulario de contacto y a Luis ya le llegaron sus datos. No se los pidas otra vez.';
