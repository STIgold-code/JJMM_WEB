'use client'

import type { LexicalEditor } from 'lexical'
import { CAN_REDO_COMMAND, CAN_UNDO_COMMAND, COMMAND_PRIORITY_LOW } from 'lexical'
import { useEffect, useState } from 'react'

import {
  $estadoDeLaSeleccion,
  type EstadoDeLaSeleccion,
  SIN_SELECCION,
} from './estado-de-la-seleccion'

export interface EstadoDeLaBarra {
  seleccion: EstadoDeLaSeleccion
  puedeDeshacer: boolean
  puedeRehacer: boolean
}

// Sigue al cursor para mostrar qué está activo en la barra, y si hay algo que deshacer o rehacer.
export function useEstadoDeLaBarra(editor: LexicalEditor): EstadoDeLaBarra {
  const [seleccion, setSeleccion] = useState<EstadoDeLaSeleccion>(SIN_SELECCION)
  const [puedeDeshacer, setPuedeDeshacer] = useState(false)
  const [puedeRehacer, setPuedeRehacer] = useState(false)

  useEffect(() => {
    const quitar = [
      editor.registerUpdateListener(({ editorState }) =>
        editorState.read(() => setSeleccion($estadoDeLaSeleccion())),
      ),
      editor.registerCommand(
        CAN_UNDO_COMMAND,
        (puede) => {
          setPuedeDeshacer(puede)
          return false
        },
        COMMAND_PRIORITY_LOW,
      ),
      editor.registerCommand(
        CAN_REDO_COMMAND,
        (puede) => {
          setPuedeRehacer(puede)
          return false
        },
        COMMAND_PRIORITY_LOW,
      ),
    ]
    return () => quitar.forEach((desregistrar) => desregistrar())
  }, [editor])

  return { seleccion, puedeDeshacer, puedeRehacer }
}
