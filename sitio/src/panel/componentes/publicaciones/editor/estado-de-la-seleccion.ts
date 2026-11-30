import { $isListItemNode, $isListNode } from '@lexical/list'
import { $isHeadingNode, $isQuoteNode } from '@lexical/rich-text'
import { $getSelection, $isRangeSelection, type LexicalNode } from 'lexical'

import type { TipoDeBloque } from './comandos-del-editor'
import { $enlaceDeLaSeleccion } from './comandos-del-editor'

// Lo que la barra muestra como activo donde está el cursor (estado «presionado» de cada botón).
export interface EstadoDeLaSeleccion {
  bloque: TipoDeBloque
  negrita: boolean
  cursiva: boolean
  cita: boolean
  lista: 'bullet' | 'number' | null
  // Dirección del enlace donde está el cursor.
  enlace: string | null
  hayTextoSeleccionado: boolean
}

export const SIN_SELECCION: EstadoDeLaSeleccion = {
  bloque: 'parrafo',
  negrita: false,
  cursiva: false,
  cita: false,
  lista: null,
  enlace: null,
  hayTextoSeleccionado: false,
}

function tipoDeBloque(bloque: LexicalNode | null): TipoDeBloque {
  if (!$isHeadingNode(bloque)) return 'parrafo'
  return bloque.getTag() === 'h3' ? 'h3' : 'h2'
}

function listaDe(nodo: LexicalNode): 'bullet' | 'number' | null {
  const elemento = [nodo, ...nodo.getParents()].find($isListItemNode)
  const lista = elemento?.getParent()
  if (!$isListNode(lista)) return null
  const tipo = lista.getListType()
  return tipo === 'bullet' || tipo === 'number' ? tipo : null
}

export function $estadoDeLaSeleccion(): EstadoDeLaSeleccion {
  const seleccion = $getSelection()
  if (!$isRangeSelection(seleccion)) return SIN_SELECCION
  const nodo = seleccion.anchor.getNode()
  const bloque = nodo.getTopLevelElement()
  return {
    bloque: tipoDeBloque(bloque),
    negrita: seleccion.hasFormat('bold'),
    cursiva: seleccion.hasFormat('italic'),
    cita: $isQuoteNode(bloque),
    lista: listaDe(nodo),
    enlace: $enlaceDeLaSeleccion()?.getCampos().url ?? null,
    hayTextoSeleccionado: !seleccion.isCollapsed(),
  }
}
