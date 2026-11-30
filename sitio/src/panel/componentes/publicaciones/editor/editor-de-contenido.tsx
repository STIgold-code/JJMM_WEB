'use client'

import { LexicalComposer } from '@lexical/react/LexicalComposer'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { ContentEditable } from '@lexical/react/LexicalContentEditable'
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary'
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin'
import { ListPlugin } from '@lexical/react/LexicalListPlugin'
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin'
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin'
import { useEffect } from 'react'

import type { ImagenElegida } from '../../../dominio/selector-de-imagen'
import { BarraDeFormato } from './barra-de-formato'
import { ESPACIO_DE_NOMBRES, NODOS_DEL_EDITOR, TEMA_DEL_EDITOR } from './configuracion-del-editor'
import { ContextoDeImagenes } from './imagen-del-contenido'
import { registrarNormalizacion } from './normalizacion-del-contenido'

export interface PropsDelEditor {
  // Id del área editable y del título que la nombra (accesibilidad).
  id: string
  idDelTitulo: string
  idDelError: string
  error?: string
  // Estado de Lexical guardado (ya revisado: solo nodos que el editor admite).
  inicial: unknown
  // Las imágenes conocidas (del contenido guardado y las que se insertan), por id.
  imagenes: ReadonlyMap<number, ImagenElegida>
  alConocerImagen: (imagen: ImagenElegida) => void
  alCambiar: (contenido: unknown) => void
}

function Normalizacion() {
  const [editor] = useLexicalComposerContext()
  useEffect(() => registrarNormalizacion(editor), [editor])
  return null
}

const PLACEHOLDER = 'Escribe aquí el artículo. Usa «Título» para separar sus partes.'

function AreaEditable({
  id,
  idDelTitulo,
  idDelError,
  error,
}: Pick<PropsDelEditor, 'id' | 'idDelTitulo' | 'idDelError' | 'error'>) {
  return (
    <div className="relative">
      <ContentEditable
        id={id}
        ariaLabelledBy={idDelTitulo}
        ariaDescribedBy={error ? idDelError : undefined}
        ariaInvalid={error ? true : undefined}
        ariaMultiline
        aria-placeholder={PLACEHOLDER}
        placeholder={
          <p className="pointer-events-none absolute top-4 left-[1.15rem] text-placeholder">
            {PLACEHOLDER}
          </p>
        }
        className="min-h-64 px-[1.15rem] py-4 leading-[1.65] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      />
    </div>
  )
}

// Editor del contenido de una publicación, sobre Lexical: lo que guarda es el estado de Lexical que
// valida Payload y dibuja el sitio. Se carga solo en esta pantalla del panel (`next/dynamic`).
export function EditorDeContenido(props: PropsDelEditor) {
  const { id, inicial, imagenes, alConocerImagen, alCambiar } = props
  const configuracion = {
    namespace: ESPACIO_DE_NOMBRES,
    nodes: [...NODOS_DEL_EDITOR],
    theme: TEMA_DEL_EDITOR,
    editorState: JSON.stringify(inicial),
    onError: (error: Error) => {
      throw error
    },
  }
  return (
    <ContextoDeImagenes.Provider value={imagenes}>
      <LexicalComposer initialConfig={configuracion}>
        <div className="rounded-lg border border-input bg-card">
          <BarraDeFormato idDelArea={id} alConocerImagen={alConocerImagen} />
          <RichTextPlugin
            contentEditable={<AreaEditable {...props} />}
            ErrorBoundary={LexicalErrorBoundary}
          />
        </div>
        <HistoryPlugin />
        <ListPlugin />
        <Normalizacion />
        <OnChangePlugin ignoreSelectionChange onChange={(estado) => alCambiar(estado.toJSON())} />
      </LexicalComposer>
    </ContextoDeImagenes.Provider>
  )
}
