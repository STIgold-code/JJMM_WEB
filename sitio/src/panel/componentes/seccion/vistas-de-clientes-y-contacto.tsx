import { MapPin, MessageCircle, Phone } from 'lucide-react'

import type { ContextoDeSeccion } from '../../aplicacion/consultar-seccion-del-inicio'
import type { ContenidoDelFormulario } from '../../dominio/formulario-de-seccion'
import { MiniaturaDeImagen } from '../comunes/miniatura-de-imagen'
import { BotonAmarillo } from './vistas-de-textos'

type Logos = Extract<ContextoDeSeccion, { tipo: 'clientes' }>['logos']
type Contacto = Extract<ContenidoDelFormulario, { tipo: 'contacto' }>

// «Nuestros clientes»: los logotipos visibles (en el sitio pasan solos en carrusel).
export function VistaDeClientes({ logos }: { logos: Logos }) {
  if (logos.length === 0)
    return (
      <p className="py-6 text-center text-[#4b5b6d]">
        Ningún cliente está visible: la sección no muestra logotipos.
      </p>
    )
  return (
    <>
      <ul className="grid grid-cols-4 gap-2">
        {logos.slice(0, 8).map((cliente) => (
          <li
            key={cliente.id}
            className="overflow-hidden rounded-[0.45rem] border border-[#dbe3ec]"
          >
            <MiniaturaDeImagen
              url={cliente.logo?.url ?? null}
              alt={cliente.nombre}
              sizes="6rem"
              entera
            />
          </li>
        ))}
      </ul>
      <p className="mt-3 text-center text-[#66768c]">Los logotipos pasan solos en carrusel.</p>
    </>
  )
}

const BOTON_DE_SEDE = 'inline-flex items-center gap-1 rounded-sm px-2 py-1 font-semibold'

function Sede({ sede, contenido }: { sede: string; contenido: Contacto }) {
  const foto = contenido.fotoDelMapa?.url
  return (
    <div className="grid gap-2 rounded-md border border-[#dbe3ec] p-3">
      <p className="font-bold text-[#0f3354]">Sede {sede}</p>
      <div className="flex flex-wrap gap-1">
        <span className={`${BOTON_DE_SEDE} bg-[#25d366] text-[#0b3d1e]`}>
          <MessageCircle aria-hidden="true" className="size-3" />
          WhatsApp
        </span>
        <span className={`${BOTON_DE_SEDE} bg-[#1d629c] text-white`}>
          <Phone aria-hidden="true" className="size-3" />
          Llamar
        </span>
        {contenido.comoLlegar.trim() && (
          <span className={`${BOTON_DE_SEDE} border border-[#1d629c] text-[#1d629c]`}>
            <MapPin aria-hidden="true" className="size-3" />
            {contenido.comoLlegar}
          </span>
        )}
      </div>
      <div
        className="grid h-24 place-items-center rounded-sm bg-[#0f3354] bg-cover bg-center font-semibold text-white"
        // La dirección va entre comillas y escapada: nunca sale del `url()`.
        style={
          foto
            ? {
                backgroundImage: `linear-gradient(rgb(15 51 84 / 0.55), rgb(15 51 84 / 0.55)), url(${JSON.stringify(foto)})`,
              }
            : undefined
        }
      >
        {contenido.botonDelMapa.trim() || 'Sin botón: el mapa no se puede abrir'}
      </div>
    </div>
  )
}

function Formulario({ contenido }: { contenido: Contacto }) {
  const opciones = contenido.opciones.map((o) => o.texto.trim()).filter(Boolean)
  const campo = 'rounded-sm border border-[#dbe3ec] px-2 py-1 text-[#66768c]'
  return (
    <div className="grid gap-1.5 rounded-md bg-[#f4f7fb] p-3">
      <p className="font-bold text-[#0f3354]">
        {contenido.formularioTitulo.trim() || 'Sin título'}
      </p>
      {contenido.formularioTexto.trim() && (
        <p className="text-[#4b5b6d]">{contenido.formularioTexto}</p>
      )}
      <span className={campo}>Nombre</span>
      <span className={campo}>
        ¿Qué necesitas? ·{' '}
        {opciones.length ? `${opciones.length} opciones: ${opciones.join(', ')}` : 'Sin opciones'}
      </span>
      <span className={campo}>Mensaje</span>
      <span>
        <BotonAmarillo>{contenido.formularioBoton.trim() || 'Botón sin texto'}</BotonAmarillo>
      </span>
    </div>
  )
}

// «Contáctanos»: las pestañas de las sedes visibles (la primera abierta) y el formulario.
export function VistaDeContacto({ sedes, contenido }: { sedes: string[]; contenido: Contacto }) {
  const [primera] = sedes
  return (
    <div className="grid gap-3">
      {primera ? (
        <>
          <div aria-hidden="true" className="flex flex-wrap gap-1">
            {sedes.map((sede, indice) => (
              <span
                key={sede}
                className={`rounded-t-sm px-2 py-1 font-semibold ${indice === 0 ? 'bg-[#1d629c] text-white' : 'bg-[#eaf1f8] text-[#154771]'}`}
              >
                {sede}
              </span>
            ))}
          </div>
          <Sede sede={primera} contenido={contenido} />
        </>
      ) : (
        <p className="text-center text-[#4b5b6d]">Ninguna sede está visible.</p>
      )}
      <Formulario contenido={contenido} />
    </div>
  )
}
