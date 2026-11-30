import {
  $createHeadingNode,
  $createQuoteNode,
  $isHeadingNode,
  $isQuoteNode,
} from '@lexical/rich-text'
import {
  $createParagraphNode,
  $getRoot,
  $getSelection,
  $isElementNode,
  $isParagraphNode,
  $isRangeSelection,
  type ElementNode,
  type LexicalNode,
} from 'lexical'

import { $crearEnlace, $esEnlace, type CamposDeEnlace, type NodoDeEnlace } from './nodo-de-enlace'
import { $crearImagen } from './nodo-de-imagen'

// Lo que hace cada botón de la barra, como funciones `$` de Lexical (corren dentro de
// `editor.update`). Las mismas funciones se prueban sin navegador: lo que producen es lo que el
// servidor valida y el sitio dibuja.
export type TipoDeBloque = 'parrafo' | 'h2' | 'h3'

const esBloqueDeTexto = (nodo: LexicalNode): nodo is ElementNode =>
  $isParagraphNode(nodo) || $isHeadingNode(nodo) || $isQuoteNode(nodo)

// Los bloques de primer nivel que toca la selección (párrafos, títulos y citas; no listas).
function $bloquesSeleccionados(): ElementNode[] {
  const seleccion = $getSelection()
  if (!$isRangeSelection(seleccion)) return []
  const bloques = new Map<string, ElementNode>()
  for (const nodo of [seleccion.anchor.getNode(), ...seleccion.getNodes()]) {
    const bloque = nodo.getTopLevelElement()
    if (bloque && esBloqueDeTexto(bloque)) bloques.set(bloque.getKey(), bloque)
  }
  return [...bloques.values()]
}

const nuevoBloque = (tipo: TipoDeBloque | 'cita'): ElementNode => {
  if (tipo === 'cita') return $createQuoteNode()
  return tipo === 'parrafo' ? $createParagraphNode() : $createHeadingNode(tipo)
}

// Cambia el estilo de los bloques seleccionados conservando su texto (y la selección).
export function $aplicarBloque(tipo: TipoDeBloque | 'cita'): void {
  for (const bloque of $bloquesSeleccionados()) bloque.replace(nuevoBloque(tipo), true)
}

// «Cita»: si todo lo seleccionado ya es cita vuelve a párrafo; si no, lo vuelve cita.
export function $alternarCita(): void {
  const bloques = $bloquesSeleccionados()
  const todasCitas = bloques.length > 0 && bloques.every($isQuoteNode)
  $aplicarBloque(todasCitas ? 'parrafo' : 'cita')
}

export function $enlaceDeLaSeleccion() {
  const seleccion = $getSelection()
  if (!$isRangeSelection(seleccion)) return null
  const enlace = (nodo: LexicalNode) => ($esEnlace(nodo) ? nodo : nodo.getParents().find($esEnlace))
  const [inicio, fin] = [enlace(seleccion.anchor.getNode()), enlace(seleccion.focus.getNode())]
  return inicio && fin && inicio.is(fin) ? inicio : null
}

// Pone el enlace en el texto seleccionado (o cambia la dirección del enlace donde está).
export function $aplicarEnlace(campos: CamposDeEnlace): boolean {
  const seleccion = $getSelection()
  if (!$isRangeSelection(seleccion)) return false
  const actual = $enlaceDeLaSeleccion()
  if (actual) {
    actual.setCampos(campos)
    return true
  }
  if (seleccion.isCollapsed()) return false
  envolverEnEnlaces(seleccion.extract(), campos)
  return true
}

const esBloque = (nodo: LexicalNode): boolean => $isElementNode(nodo) && !nodo.isInline()

function moverAlEnlace(nodo: LexicalNode, enlace: NodoDeEnlace): void {
  if (!$esEnlace(nodo)) {
    enlace.append(nodo)
    return
  }
  enlace.append(...nodo.getChildren())
  nodo.remove()
}

// Cada tramo seguido de nodos en línea con el mismo padre queda dentro de un enlace nuevo; los
// enlaces que había adentro se disuelven en él y uno que ya contenía parte de la selección toma
// la dirección nueva (como el `$toggleLink` de Payload).
function envolverEnEnlaces(nodos: LexicalNode[], campos: CamposDeEnlace) {
  let padreAnterior: ElementNode | null = null
  let enlace: NodoDeEnlace | null = null
  for (const nodo of nodos) {
    const padre = nodo.getParent()
    if (!padre || padre === enlace || esBloque(nodo)) continue
    if ($esEnlace(padre)) {
      padre.setCampos(campos)
      continue
    }
    if (enlace === null || !padre.is(padreAnterior)) {
      padreAnterior = padre
      enlace = $crearEnlace(campos)
      nodo.insertBefore(enlace)
    }
    moverAlEnlace(nodo, enlace)
  }
}

// Quita el enlace donde está la selección y deja su texto.
export function $quitarEnlace(): void {
  const enlace = $enlaceDeLaSeleccion()
  if (!enlace) return
  for (const hijo of enlace.getChildren()) enlace.insertBefore(hijo)
  enlace.remove()
}

// Inserta una imagen como bloque después del bloque donde está la selección (o en su lugar, si
// es un párrafo vacío) y deja un párrafo después para seguir escribiendo.
export function $insertarImagen(medio: number): void {
  const seleccion = $getSelection()
  const bloque = $isRangeSelection(seleccion)
    ? seleccion.anchor.getNode().getTopLevelElement()
    : null
  const imagen = $crearImagen(medio)
  if (!bloque) $getRoot().append(imagen)
  else if ($isParagraphNode(bloque) && bloque.getTextContentSize() === 0) bloque.replace(imagen)
  else bloque.insertAfter(imagen)
  const siguiente = imagen.getNextSibling()
  const parrafo = $isParagraphNode(siguiente) ? siguiente : $createParagraphNode()
  if (parrafo !== siguiente) imagen.insertAfter(parrafo)
  parrafo.selectStart()
}
