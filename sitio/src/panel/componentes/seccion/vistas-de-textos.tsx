import type { ReactNode } from 'react'

import type { CifraDelFormulario } from '../../dominio/formulario-de-seccion'
import type { Parrafo } from '../../dominio/texto-enriquecido'
import { MiniaturaDeImagen } from '../comunes/miniatura-de-imagen'
import type { ImagenElegida } from '../../dominio/selector-de-imagen'

// Piezas de las vistas previas de las secciones del inicio (versión del panel: el sitio depende
// de su CSS y de su sprite). Colores del sitio público (tokens v4), solo para parecerse a él.
export function EncabezadoDeVista({ titulo, bajada }: { titulo: string; bajada: string }) {
  return (
    <>
      <p className="mb-1 text-center font-marca text-[1.35rem] font-medium text-[#0f3354] uppercase [overflow-wrap:anywhere]">
        {titulo.trim() || 'Sin título'}
      </p>
      {bajada.trim() && (
        <p className="mx-auto mb-4 max-w-[28rem] text-center text-[#4b5b6d]">{bajada}</p>
      )}
    </>
  )
}

export function BotonAmarillo({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block rounded-sm bg-[#feee00] px-[0.7rem] py-[0.3rem] font-bold text-[#0f3354]">
      {children}
    </span>
  )
}

// «Quiénes somos»: las cifras en círculos y la presentación con lo resaltado en azul y negrita.
export function VistaDeQuienesSomos(props: {
  cifras: CifraDelFormulario[]
  presentacion: Parrafo[] | null
}) {
  return (
    <>
      {props.cifras.length > 0 && (
        <ul className="mb-4 grid grid-cols-2 gap-2">
          {props.cifras.map((cifra) => (
            <li
              key={cifra.clave}
              className="grid justify-items-center gap-0.5 rounded-full border-2 border-[#1d629c] px-2 py-3 text-center text-[#4b5b6d] [overflow-wrap:anywhere]"
            >
              <span>{cifra.prefijo}</span>
              <b className="font-marca text-lg text-[#0f3354]">
                {cifra.valor.trim() || '0'}
                {cifra.sufijo.trim() && ` ${cifra.sufijo}`}
              </b>
              <span>{cifra.descripcion}</span>
            </li>
          ))}
        </ul>
      )}
      <Presentacion parrafos={props.presentacion} />
    </>
  )
}

// Nula: la presentación guardada no se puede editar en el panel; el sitio sigue mostrándola.
function Presentacion({ parrafos }: { parrafos: Parrafo[] | null }) {
  if (parrafos === null)
    return (
      <p className="text-center text-[#66768c]">
        La presentación no cambia: el sitio sigue mostrando la guardada.
      </p>
    )
  return parrafos.map((parrafo, indice) => (
    <p key={indice} className="mb-2 leading-relaxed text-[#4b5b6d]">
      {parrafo.map((parte, i) =>
        parte.resaltado ? (
          <strong key={i} className="font-bold text-[#1d629c]">
            {parte.texto}
          </strong>
        ) : (
          <span key={i}>{parte.texto}</span>
        ),
      )}
    </p>
  ))
}

interface PropsDeServicios {
  rueda: ImagenElegida | null
  areas: { codigo: string; nombreCorto: string }[]
  boton: string
}

// «Nuestros servicios»: la rueda, las pestañas de las áreas (la primera abierta) y el botón.
export function VistaDeServicios({ rueda, areas, boton }: PropsDeServicios) {
  return (
    <div className="grid justify-items-center gap-3">
      <MiniaturaDeImagen
        url={rueda?.url ?? null}
        alt=""
        sizes="16rem"
        entera
        className="aspect-[500/550] max-w-64"
      />
      <div aria-hidden="true" className="flex flex-wrap justify-center gap-1">
        {areas.map((area, indice) => (
          <span
            key={area.codigo}
            className={`rounded-full border px-2 py-0.5 ${indice === 0 ? 'border-[#1d629c] bg-[#1d629c] text-white' : 'border-[#dbe3ec] text-[#154771]'}`}
          >
            <b className="mr-1">{area.codigo}</b>
            {area.nombreCorto}
          </span>
        ))}
      </div>
      <span className="rounded-sm bg-[#1d629c] px-[0.7rem] py-[0.3rem] font-bold text-white">
        {boton.trim() || 'Botón sin texto'}
      </span>
    </div>
  )
}
