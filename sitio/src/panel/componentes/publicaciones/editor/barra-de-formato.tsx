'use client'

import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { Redo2, Undo2 } from 'lucide-react'

import type { ImagenElegida } from '../../../dominio/selector-de-imagen'
import { BotonDeFormato, Separador } from './boton-de-formato'
import { DialogoDeEnlace } from './dialogo-de-enlace'
import { Bloques, EstiloDelParrafo, FormatoDelTexto } from './grupos-de-la-barra'
import { useAccionesDeLaBarra } from './use-acciones-de-la-barra'
import { useEstadoDeLaBarra } from './use-estado-de-la-barra'

interface Props {
  idDelArea: string
  alConocerImagen: (imagen: ImagenElegida) => void
}

// Barra de formato de la maqueta: estilo del párrafo, negrita, cursiva, enlace, listas, cita,
// imagen, deshacer y rehacer. Queda fija bajo la barra superior al bajar por el texto y en el
// celular se reparte en varias filas.
export function BarraDeFormato({ idDelArea, alConocerImagen }: Props) {
  const [editor] = useLexicalComposerContext()
  const { seleccion, puedeDeshacer, puedeRehacer } = useEstadoDeLaBarra(editor)
  const accion = useAccionesDeLaBarra(editor, seleccion, alConocerImagen)
  const grupo = { seleccion, accion }
  return (
    <>
      <div
        role="toolbar"
        aria-label="Formato del contenido"
        aria-controls={idDelArea}
        className="sticky top-14 z-5 flex flex-wrap items-center gap-1 rounded-t-lg border-b bg-card px-2 py-[0.35rem]"
      >
        <EstiloDelParrafo id={`${idDelArea}-estilo`} {...grupo} />
        <Separador />
        <FormatoDelTexto {...grupo} />
        <Separador />
        <Bloques {...grupo} />
        <Separador />
        <BotonDeFormato
          Icono={Undo2}
          etiqueta="Deshacer"
          title="Deshacer (Ctrl+Z)"
          disabled={!puedeDeshacer}
          onClick={accion.deshacer}
        />
        <BotonDeFormato
          Icono={Redo2}
          etiqueta="Rehacer"
          disabled={!puedeRehacer}
          onClick={accion.rehacer}
        />
      </div>
      <DialogoDeEnlace {...accion.enlace} />
    </>
  )
}
