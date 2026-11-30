'use client'

import { $insertList, $removeList } from '@lexical/list'
import {
  $getSelection,
  $setSelection,
  type BaseSelection,
  FORMAT_TEXT_COMMAND,
  type LexicalEditor,
  REDO_COMMAND,
  UNDO_COMMAND,
} from 'lexical'
import { useState } from 'react'
import { toast } from 'sonner'

import type { ImagenElegida } from '../../../dominio/selector-de-imagen'
import {
  $alternarCita,
  $aplicarBloque,
  $aplicarEnlace,
  $insertarImagen,
  $quitarEnlace,
  type TipoDeBloque,
} from './comandos-del-editor'
import type { EstadoDeLaSeleccion } from './estado-de-la-seleccion'
import { camposDeEnlace } from './nodo-de-enlace'

// El enlace y la imagen abren un diálogo (el foco sale del editor): la selección se guarda antes
// de abrirlo y se recupera al aplicar.
function useSeleccionGuardada(editor: LexicalEditor) {
  const [guardada, setGuardada] = useState<BaseSelection | null>(null)
  return {
    recordarSeleccion: () =>
      editor.getEditorState().read(() => setGuardada($getSelection()?.clone() ?? null)),
    enLaSeleccion: (paso: () => void) => {
      editor.update(() => {
        if (guardada) $setSelection(guardada.clone())
        paso()
      })
      editor.focus()
    },
  }
}

type SeleccionGuardada = ReturnType<typeof useSeleccionGuardada>

function useDialogoDeEnlace(
  editor: LexicalEditor,
  seleccion: EstadoDeLaSeleccion,
  { recordarSeleccion, enLaSeleccion }: SeleccionGuardada,
) {
  const [actual, setActual] = useState<string | null>(null)
  const abrirEnlace = () => {
    if (!seleccion.enlace && !seleccion.hayTextoSeleccionado) {
      toast.info('Primero selecciona el texto del enlace', {
        description: 'Después pulsa «Enlace».',
      })
      return
    }
    recordarSeleccion()
    setActual(seleccion.enlace ?? '')
  }
  const aplicar = (paso: () => void) => {
    enLaSeleccion(paso)
    setActual(null)
  }
  const enlace = {
    actual,
    alAceptar: (url: string) => {
      const campos = camposDeEnlace(url)
      if (campos) aplicar(() => $aplicarEnlace(campos))
    },
    alQuitar: () => aplicar($quitarEnlace),
    alCerrar: () => {
      setActual(null)
      editor.focus()
    },
  }
  return { abrirEnlace, enlace }
}

// Lo que hace cada control de la barra, con las funciones `$` de `comandos-del-editor`.
export function useAccionesDeLaBarra(
  editor: LexicalEditor,
  seleccion: EstadoDeLaSeleccion,
  alConocerImagen: (imagen: ImagenElegida) => void,
) {
  const guardada = useSeleccionGuardada(editor)
  return {
    ...useDialogoDeEnlace(editor, seleccion, guardada),
    bloque: (tipo: TipoDeBloque) => editor.update(() => $aplicarBloque(tipo)),
    formato: (tipo: 'bold' | 'italic') => editor.dispatchCommand(FORMAT_TEXT_COMMAND, tipo),
    lista: (tipo: 'bullet' | 'number') =>
      editor.update(() => (seleccion.lista === tipo ? $removeList() : $insertList(tipo))),
    cita: () => editor.update($alternarCita),
    deshacer: () => editor.dispatchCommand(UNDO_COMMAND, undefined),
    rehacer: () => editor.dispatchCommand(REDO_COMMAND, undefined),
    recordarSeleccion: guardada.recordarSeleccion,
    insertarImagen: (imagen: ImagenElegida) => {
      alConocerImagen(imagen)
      guardada.enLaSeleccion(() => $insertarImagen(imagen.id))
    },
  }
}
