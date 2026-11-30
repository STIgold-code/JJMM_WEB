import { $isListItemNode, ListItemNode, ListNode } from '@lexical/list'
import { $createHeadingNode, HeadingNode, QuoteNode } from '@lexical/rich-text'
import {
  $createTextNode,
  COMMAND_PRIORITY_CRITICAL,
  type ElementNode,
  FORMAT_ELEMENT_COMMAND,
  FORMAT_TEXT_COMMAND,
  INDENT_CONTENT_COMMAND,
  type LexicalEditor,
  OUTDENT_CONTENT_COMMAND,
  ParagraphNode,
  TabNode,
  TextNode,
} from 'lexical'

import { NodoDeEnlace } from './nodo-de-enlace'

// Transformaciones que dejan el contenido dentro de lo que admite el panel, venga de donde venga
// (texto pegado de Word o de otra página, atajos del navegador, arrastrar y soltar): solo negrita y
// cursiva, sin estilos, sin alineación ni sangría, títulos 2 y 3, listas de un nivel con viñetas o
// numeradas. Lo que no tiene nodo registrado (tablas, imágenes, código) llega como texto.
const NEGRITA_Y_CURSIVA = 0b11

function limpiarTexto(texto: TextNode): void {
  if ((texto.getFormat() & ~NEGRITA_Y_CURSIVA) !== 0)
    texto.setFormat(texto.getFormat() & NEGRITA_Y_CURSIVA)
  if (texto.getStyle() !== '') texto.setStyle('')
  if (texto.getMode() !== 'normal') texto.setMode('normal')
  if (texto.getDetail() !== 0) texto.setDetail(0)
}

function limpiarElemento(elemento: ElementNode, conSangria = true): void {
  if (elemento.getFormatType() !== '') elemento.setFormat('')
  if (conSangria && elemento.getIndent() !== 0) elemento.setIndent(0)
  if ((elemento.getTextFormat() & ~NEGRITA_Y_CURSIVA) !== 0)
    elemento.setTextFormat(elemento.getTextFormat() & NEGRITA_Y_CURSIVA)
  if (elemento.getTextStyle() !== '') elemento.setTextStyle('')
}

// h1 pasa a título (h2) porque el artículo ya tiene su h1; h4 a h6, a subtítulo (h3).
function limpiarTitulo(titulo: HeadingNode): void {
  limpiarElemento(titulo)
  const etiqueta = titulo.getTag()
  if (etiqueta === 'h2' || etiqueta === 'h3') return
  titulo.replace($createHeadingNode(etiqueta === 'h1' ? 'h2' : 'h3'), true)
}

// Una lista dentro de otra se aplana: sus elementos pasan después del elemento que la contenía.
function limpiarLista(lista: ListNode): void {
  limpiarElemento(lista)
  if (lista.getListType() === 'check') lista.setListType('bullet')
  const contenedor = lista.getParent()
  if (!$isListItemNode(contenedor)) return
  let ancla: ElementNode = contenedor
  for (const elemento of lista.getChildren()) {
    ancla.insertAfter(elemento)
    if ($isListItemNode(elemento)) ancla = elemento
  }
  lista.remove()
  if (contenedor.isEmpty()) contenedor.remove()
}

function limpiarElementoDeLista(elemento: ListItemNode): void {
  // La sangría de un elemento de lista es su anidamiento: la resuelve `limpiarLista`.
  limpiarElemento(elemento, false)
  if (elemento.getChecked() !== undefined) elemento.setChecked(undefined)
}

// Atajos y comandos que producirían algo fuera de lo admitido (Ctrl+U, alinear, sangrar): se
// detienen antes de que los atienda Lexical. Negrita (Ctrl+B) y cursiva (Ctrl+I) siguen.
function registrarRestricciones(editor: LexicalEditor) {
  const detener = () => true
  return [
    editor.registerCommand(
      FORMAT_TEXT_COMMAND,
      (formato) => formato !== 'bold' && formato !== 'italic',
      COMMAND_PRIORITY_CRITICAL,
    ),
    editor.registerCommand(FORMAT_ELEMENT_COMMAND, detener, COMMAND_PRIORITY_CRITICAL),
    editor.registerCommand(INDENT_CONTENT_COMMAND, detener, COMMAND_PRIORITY_CRITICAL),
    editor.registerCommand(OUTDENT_CONTENT_COMMAND, detener, COMMAND_PRIORITY_CRITICAL),
  ]
}

export function registrarNormalizacion(editor: LexicalEditor): () => void {
  const quitar = [
    ...registrarRestricciones(editor),
    editor.registerNodeTransform(TextNode, limpiarTexto),
    // Una tabulación pegada se vuelve un espacio.
    editor.registerNodeTransform(TabNode, (tab) => tab.replace($createTextNode(' '))),
    editor.registerNodeTransform(ParagraphNode, (p) => limpiarElemento(p)),
    editor.registerNodeTransform(QuoteNode, (cita) => limpiarElemento(cita)),
    editor.registerNodeTransform(HeadingNode, limpiarTitulo),
    editor.registerNodeTransform(ListNode, limpiarLista),
    editor.registerNodeTransform(ListItemNode, limpiarElementoDeLista),
    editor.registerNodeTransform(NodoDeEnlace, (enlace) => limpiarElemento(enlace)),
  ]
  return () => quitar.forEach((desregistrar) => desregistrar())
}
