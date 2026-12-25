// Formulario corto de Nube y Adopción de IA (Luis, 24 dic 2026): qué le interesa a la persona,
// nombre, correo y WhatsApp con indicativo. `detalle` lo llena la página con lo que la persona
// eligió ("optimizar costos", "Armé a Lupe, para soporte"); sin JavaScript va vacío.
import { Input } from '@/components/ui/input';
import type { Dictionary } from '@/i18n/es';
import type { Interes } from '@/lib/formularios/opciones';
import {
  Autorizacion,
  BotonEnviar,
  Campo,
  CampoNombre,
  CampoTelefono,
  clasesControles,
  TarjetaFormulario,
  type MensajesFormulario,
  type TextosAutorizacion,
  type TextosContacto,
} from './partes';

export interface TextosRapido {
  titulo: string;
  interes: string;
  correo: string;
  autorizacion: TextosAutorizacion;
  enviar: string;
  enviado: string;
  error: string;
}

interface Props {
  contacto: TextosContacto;
  textos: TextosRapido;
  intereses: { valor: Interes; texto: string }[];
  mensajes: MensajesFormulario;
  idioma: string;
  pagina: string;
  politicaHref: string;
  /** Selector de hora de la llamada gratis; solo si la llamada está entre los intereses. */
  agenda: Dictionary['agenda'];
}

export function FormularioRapido({
  contacto,
  textos,
  intereses,
  mensajes,
  idioma,
  pagina,
  politicaHref,
  agenda,
}: Props) {
  const clases = clasesControles('raised');
  return (
    <TarjetaFormulario
      formulario="rapido"
      idioma={idioma}
      pagina={pagina}
      mensajes={mensajes}
      enviado={textos.enviado}
      error={textos.error}
      variante="raised"
      className="gap-4.5 p-[clamp(22px,2.6vw,40px)]"
    >
      <h3 className="text-title-md font-bold text-balance">{textos.titulo}</h3>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[13px] font-bold">{textos.interes}</legend>
        <div className="opciones-pildora">
          {intereses.map(({ valor, texto }, i) => (
            <label key={valor}>
              <input type="radio" name="interes" value={valor} defaultChecked={i === 0} />
              {texto}
            </label>
          ))}
        </div>
      </fieldset>
      {/* Vacío y oculto hasta que agenda.ts confirma que hay horas (24 dic 2026). */}
      {intereses.some(({ valor }) => valor === 'llamada') && (
        <div
          data-agenda={JSON.stringify({
            dia: agenda.dia,
            hora: agenda.hora,
            zona: agenda.zona,
            cargando: agenda.cargando,
            sinCupos: agenda.sinCupos,
          })}
          className="flex flex-col gap-4.5"
          hidden
        />
      )}
      <input type="hidden" name="detalle" value="" />
      <CampoNombre prefijo="rapido" etiqueta={contacto.nombre} variante="raised" />
      <Campo id="rapido-correo" etiqueta={textos.correo}>
        <Input
          id="rapido-correo"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          className={clases.input}
        />
      </Campo>
      <CampoTelefono prefijo="rapido" textos={contacto} idioma={idioma} variante="raised" />
      <Autorizacion id="rapido-acepta" textos={textos.autorizacion} politicaHref={politicaHref} />
      <BotonEnviar texto={textos.enviar} />
    </TarjetaFormulario>
  );
}
