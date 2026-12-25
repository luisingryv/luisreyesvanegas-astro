// El formulario que Mei abre en el chat, con los mismos campos y la misma autorización que los
// demás. Va dentro de un <template>: chat.ts lo copia, lo llena con lo que la persona ya contó y
// formulario.ts lo valida y lo envía a /api/mei/contacto.
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Autorizacion,
  BotonEnviar,
  Campo,
  CampoNombre,
  CampoTelefono,
  clasesControles,
  type MensajesFormulario,
  type TextosAutorizacion,
  type TextosContacto,
} from '../formularios/partes';
import { NOMBRES_UTM } from '@/lib/utm';

interface Props {
  titulo: string;
  mensaje: string;
  correo: string;
  contacto: TextosContacto;
  autorizacion: TextosAutorizacion;
  enviar: string;
  enviado: string;
  error: string;
  mensajes: MensajesFormulario;
  idioma: string;
  politicaHref: string;
}

export function FormularioMei(p: Props) {
  const clases = clasesControles('raised');
  return (
    <form
      method="post"
      action="/api/mei/contacto"
      aria-label={p.titulo}
      className="relative flex flex-col gap-3 rounded-sm border border-hairline p-4"
      data-formulario="mei"
      data-mensajes={JSON.stringify(p.mensajes)}
    >
      <p className="font-bold">{p.titulo}</p>
      <p
        tabIndex={-1}
        className="formulario-aviso font-bold text-link outline-none"
        data-aviso-enviado
      >
        {p.enviado}
      </p>
      <p
        tabIndex={-1}
        className="formulario-aviso font-bold text-error outline-none"
        data-aviso-error
      >
        {p.error}
      </p>
      <p className="sr-only" aria-live="polite" data-anuncio />
      <input type="hidden" name="clave" value="" />
      {NOMBRES_UTM.map((utm) => (
        <input key={utm} type="hidden" name={utm} value="" />
      ))}
      {/* Campo trampa: invisible para personas y lectores de pantalla. */}
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <label>
          sitio web
          <input type="text" name="sitio_web" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <Campo id="mei-mensaje" etiqueta={p.mensaje}>
        <Textarea
          id="mei-mensaje"
          name="mensaje"
          rows={3}
          required
          minLength={5}
          maxLength={2500}
          className={clases.textarea}
        />
      </Campo>
      <CampoNombre prefijo="mei" etiqueta={p.contacto.nombre} variante="raised" />
      <Campo id="mei-correo" etiqueta={p.correo}>
        <Input
          id="mei-correo"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          className={clases.input}
        />
      </Campo>
      <CampoTelefono
        prefijo="mei"
        textos={p.contacto}
        idioma={p.idioma}
        variante="raised"
        soloInicial
      />
      <Autorizacion id="mei-acepta" textos={p.autorizacion} politicaHref={p.politicaHref} />
      <BotonEnviar texto={p.enviar} />
    </form>
  );
}
