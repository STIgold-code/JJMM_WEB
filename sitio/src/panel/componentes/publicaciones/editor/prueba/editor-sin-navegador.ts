import { $insertList, registerList } from '@lexical/list'
import { registerRichText } from '@lexical/rich-text'
import {
  $createParagraphNode,
  $createRangeSelection,
  $createTextNode,
  $getRoot,
  $setSelection,
  createEditor,
  FORMAT_TEXT_COMMAND,
  type LexicalEditor,
  type TextNode,
} from 'lexical'

import {
  $alternarCita,
  $aplicarBloque,
  $aplicarEnlace,
  $insertarImagen,
} from '../comandos-del-editor'
import { ESPACIO_DE_NOMBRES, NODOS_DEL_EDITOR } from '../configuracion-del-editor'
import { camposDeEnlace } from '../nodo-de-enlace'
import { registrarNormalizacion } from '../normalizacion-del-contenido'

// El editor del panel sin navegador (Lexical funciona sin DOM): los mismos nodos, la misma
// normalización y las mismas funciones de la barra. Solo para pruebas.
export function crearEditorDePrueba(): LexicalEditor {
  const editor = createEditor({
    namespace: ESPACIO_DE_NOMBRES,
    nodes: [...NODOS_DEL_EDITOR],
    onError: (error) => {
      throw error
    },
  })
  registerRichText(editor)
  registerList(editor)
  registrarNormalizacion(editor)
  return editor
}

// Selecciona `[desde, hasta)` dentro de un nodo de texto.
export function $seleccionar(texto: TextNode, desde: number, hasta: number): void {
  const seleccion = $createRangeSelection()
  seleccion.anchor.set(texto.getKey(), desde, 'text')
  seleccion.focus.set(texto.getKey(), hasta, 'text')
  $setSelection(seleccion)
}

const parrafo = (texto: string) => {
  const nodo = $createTextNode(texto)
  $getRoot().append($createParagraphNode().append(nodo))
  return nodo
}

function enLinea(editor: LexicalEditor, paso: () => void) {
  editor.update(paso, { discrete: true })
}

// Un artículo escrito solo con la barra: negrita, cursiva, título, subtítulo, listas, cita, enlaces
// (a otro sitio, del sitio, correo y celular) e imagen.
export function escribirConLaBarra(editor: LexicalEditor): void {
  let actual: TextNode | null = null
  const formato = (tipo: 'bold' | 'italic', desde: number, hasta: number) => {
    enLinea(editor, () => actual && $seleccionar(actual, desde, hasta))
    editor.dispatchCommand(FORMAT_TEXT_COMMAND, tipo)
  }
  enLinea(editor, () => {
    $getRoot().clear()
    actual = parrafo('Cada mes, SUNAT fija la fecha.')
  })
  formato('bold', 10, 15)
  enLinea(editor, () => {
    actual = parrafo('Antes del vencimiento')
    $seleccionar(actual, 0, 5)
    $aplicarBloque('h2')
    $seleccionar(parrafo('Pasos'), 0, 1)
    $aplicarBloque('h3')
    $seleccionar(parrafo('Comprobantes de compras'), 0, 3)
    $insertList('bullet')
    $seleccionar(parrafo('Revisa y declara'), 0, 3)
    $insertList('number')
  })
  enLinea(editor, () => {
    actual = parrafo('Te avisamos con tiempo.')
    $seleccionar(actual, 0, 2)
    $alternarCita()
  })
  formato('italic', 3, 10)
  escribirEnlaces(editor)
  enLinea(editor, () => $insertarImagen(7))
}

const ENLACES = ['https://www.sunat.gob.pe/', '/guia', 'mailto:contacto@jjmm.pe', 'tel:951965242']

// Un párrafo por enlace, con el enlace en su primera palabra («Enlace»).
function escribirEnlaces(editor: LexicalEditor) {
  for (const url of ENLACES)
    enLinea(editor, () => {
      const campos = camposDeEnlace(url)
      $seleccionar(parrafo(`Enlace a ${url}`), 0, 6)
      if (campos) $aplicarEnlace(campos)
    })
}

export const contenidoDelEditor = (editor: LexicalEditor): unknown =>
  JSON.parse(JSON.stringify(editor.getEditorState().toJSON()))
