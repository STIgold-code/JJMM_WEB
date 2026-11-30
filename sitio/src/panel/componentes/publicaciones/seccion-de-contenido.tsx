'use client'

import { Info } from 'lucide-react'
import dynamic from 'next/dynamic'

import type { ImagenElegida } from '../../dominio/selector-de-imagen'
import { MensajeDeError } from '../comunes/mensaje-de-error'

// El editor (Lexical) se carga solo aquí y solo en el navegador: no llega al JavaScript de ninguna
// otra pantalla ni del sitio público.
const EditorDeContenido = dynamic(
  () => import('./editor/editor-de-contenido').then((modulo) => modulo.EditorDeContenido),
  {
    ssr: false,
    loading: () => (
      <p className="min-h-72 rounded-lg border border-input bg-card px-5 py-4 text-muted-foreground">
        Cargando el editor…
      </p>
    ),
  },
)

const ID = 'pub-contenido'
const ID_DEL_TITULO = 'pub-contenido-titulo'
const ID_DEL_ERROR = 'pub-contenido-error'

interface Props {
  editable: boolean
  inicial: unknown
  // Texto de un contenido que el editor no admite, para mostrarlo sin editar.
  textoNoEditable: readonly string[]
  imagenes: ReadonlyMap<number, ImagenElegida>
  alConocerImagen: (imagen: ImagenElegida) => void
  error?: string
  alCambiar: (contenido: unknown) => void
}

function NoEditable({ texto }: { texto: readonly string[] }) {
  return (
    <div className="grid gap-3">
      <p className="flex items-start gap-2 rounded-md border border-pendiente-borde bg-pendiente-fondo px-3 py-2 text-sm text-pendiente">
        <Info aria-hidden="true" className="mt-0.5 size-4 flex-none" />
        Este contenido tiene algo que el editor del panel no admite (por ejemplo, un bloque creado
        por el desarrollador). Se muestra sin editar y se conserva tal cual al guardar; por ahora
        solo el desarrollador puede cambiarlo. Los demás datos de la publicación sí se pueden
        editar.
      </p>
      <div
        role="group"
        aria-label="Contenido guardado, sin editar"
        className="grid gap-3 rounded-lg border bg-muted/40 px-5 py-4 [overflow-wrap:anywhere]"
      >
        {texto.length > 0 ? texto.map((parrafo, i) => <p key={i}>{parrafo}</p>) : <p>Sin texto.</p>}
      </div>
    </div>
  )
}

// «Contenido»: el editor con su barra o, si lo guardado no se puede editar aquí, su texto sin
// editar y el aviso.
export function SeccionDeContenido(props: Props) {
  const { editable, inicial, textoNoEditable, imagenes, alConocerImagen, error, alCambiar } = props
  return (
    <section
      aria-labelledby={ID_DEL_TITULO}
      className="grid gap-3 rounded-lg border bg-card p-5 shadow-sm"
    >
      <h2 id={ID_DEL_TITULO} className="text-[1.0625rem] leading-[1.35] font-[650]">
        Contenido
      </h2>
      {editable ? (
        <EditorDeContenido
          id={ID}
          idDelTitulo={ID_DEL_TITULO}
          idDelError={ID_DEL_ERROR}
          error={error}
          inicial={inicial}
          imagenes={imagenes}
          alConocerImagen={alConocerImagen}
          alCambiar={alCambiar}
        />
      ) : (
        <NoEditable texto={textoNoEditable} />
      )}
      {error && <MensajeDeError id={ID_DEL_ERROR} texto={error} />}
    </section>
  )
}
