'use client'

import { Bold, Redo2, Undo2 } from 'lucide-react'
import { type MouseEvent, type RefObject, useEffect, useRef, useState } from 'react'

import { htmlDeParrafos, parrafosDelEditor } from '../../dominio/parrafos-del-editor'
import type { Parrafo } from '../../dominio/texto-enriquecido'
import { Button } from '../ui/button'
import {
  type Comando,
  ejecutar,
  pegarComoTexto,
  soltarComoTexto,
  useSoloFormatosPermitidos,
} from './entrada-del-editor'

interface Props {
  valor: Parrafo[]
  alCambiar: (parrafos: Parrafo[]) => void
  idDeLaEtiqueta: string
  error?: string
  idDelError: string
}

// «Resaltar» se marca como activo si el cursor está dentro de una negrita del editor.
function useNegritaActiva(editor: RefObject<HTMLDivElement | null>) {
  const [activa, setActiva] = useState(false)
  useEffect(() => {
    const revisar = () => {
      const seleccion = document.getSelection()
      const dentro = seleccion?.anchorNode && editor.current?.contains(seleccion.anchorNode)
      setActiva(Boolean(dentro) && document.queryCommandState('bold'))
    }
    document.addEventListener('selectionchange', revisar)
    return () => document.removeEventListener('selectionchange', revisar)
  }, [editor])
  return activa
}

const HISTORIAL = [
  { comando: 'undo', texto: 'Deshacer', Icono: Undo2 },
  { comando: 'redo', texto: 'Rehacer', Icono: Redo2 },
] as const

function Barra({ negrita, alCambiar }: { negrita: boolean; alCambiar: () => void }) {
  // `onMouseDown` sin foco: así la selección del texto no se pierde al pulsar el botón.
  const boton = (comando: Comando) => ({
    type: 'button' as const,
    variant: 'ghost' as const,
    onMouseDown: (evento: MouseEvent) => evento.preventDefault(),
    onClick: () => {
      ejecutar(comando)
      alCambiar()
    },
  })
  return (
    <div
      role="toolbar"
      aria-label="Formato de la presentación"
      aria-controls="presentacion"
      className="flex items-center gap-1 border-b px-2 py-1"
    >
      <Button
        size="sm"
        aria-pressed={negrita}
        {...boton('bold')}
        className="aria-pressed:bg-accent aria-pressed:text-primary"
      >
        <Bold aria-hidden="true" />
        Resaltar
      </Button>
      <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
      {HISTORIAL.map(({ comando, texto, Icono }) => (
        <Button key={comando} size="icon-sm" aria-label={texto} title={texto} {...boton(comando)}>
          <Icono aria-hidden="true" />
        </Button>
      ))}
    </div>
  )
}

// Editor de la presentación (maqueta aprobada): párrafos y «Resaltar» (negrita), lo único que el
// sitio dibuja. No es un campo controlado: el HTML inicial se pone una vez y cada cambio se lee del
// DOM como párrafos. Para volver a lo guardado («Descartar»), quien lo usa le cambia la `key`. El
// HTML inicial lo arma `htmlDeParrafos`, que escapa todo el texto: nada guardado se interpreta.
export function EditorDePresentacion({
  valor,
  alCambiar,
  idDeLaEtiqueta,
  error,
  idDelError,
}: Props) {
  const editor = useRef<HTMLDivElement>(null)
  const [htmlInicial] = useState(() => htmlDeParrafos(valor))
  const negrita = useNegritaActiva(editor)
  useSoloFormatosPermitidos(editor)
  const leer = () => {
    if (editor.current) alCambiar(parrafosDelEditor(editor.current))
  }
  return (
    <div className="overflow-hidden rounded-md border border-input bg-card shadow-xs focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 has-aria-invalid:border-destructive">
      <Barra negrita={negrita} alCambiar={leer} />
      <div
        id="presentacion"
        ref={editor}
        role="textbox"
        aria-multiline="true"
        aria-labelledby={idDeLaEtiqueta}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? idDelError : undefined}
        contentEditable
        suppressContentEditableWarning
        // Enter crea un `<p>` (no un `<div>`), como los párrafos que se guardan.
        onFocus={() => document.execCommand('defaultParagraphSeparator', false, 'p')}
        onInput={leer}
        onPaste={pegarComoTexto}
        onDrop={soltarComoTexto}
        dangerouslySetInnerHTML={{ __html: htmlInicial }}
        className="min-h-40 px-3 py-2 text-sm leading-relaxed outline-none [&_p]:mb-2 [&_p:last-child]:mb-0 [&_strong]:font-bold [&_strong]:text-primary"
      />
    </div>
  )
}
