'use client'

import { type ClipboardEvent, type DragEvent, type RefObject, useEffect } from 'react'

import { esFormatoNoPermitido } from '../../dominio/parrafos-del-editor'

// `document.execCommand` está marcado como obsoleto, pero sigue siendo la única forma sin
// dependencias de aplicar negrita, deshacer y rehacer sobre un `contenteditable` en todos los
// navegadores. Solo se usan estos comandos; lo escrito se lee del DOM y se guarda como párrafos
// (nunca como HTML).
export type Comando = 'bold' | 'undo' | 'redo' | 'insertText'
export const ejecutar = (comando: Comando, valor?: string) =>
  document.execCommand(comando, false, valor)

// Lo que se pega entra como texto plano: el formato de otro programa no se puede guardar.
export function pegarComoTexto(evento: ClipboardEvent<HTMLDivElement>) {
  evento.preventDefault()
  ejecutar('insertText', evento.clipboardData.getData('text/plain'))
}

// Pone el cursor donde se soltó (Chrome y Safari: `caretRangeFromPoint`; Firefox:
// `caretPositionFromPoint`).
function cursorEn(x: number, y: number) {
  const seleccion = document.getSelection()
  if (!seleccion) return
  if (typeof document.caretPositionFromPoint === 'function') {
    const posicion = document.caretPositionFromPoint(x, y)
    if (posicion) seleccion.collapse(posicion.offsetNode, posicion.offset)
    return
  }
  const rango = document.caretRangeFromPoint(x, y)
  if (!rango) return
  seleccion.removeAllRanges()
  seleccion.addRange(rango)
}

// Lo que se arrastra al editor también entra como texto plano, en el punto donde se suelta.
export function soltarComoTexto(evento: DragEvent<HTMLDivElement>) {
  evento.preventDefault()
  const texto = evento.dataTransfer.getData('text/plain')
  if (!texto) return
  cursorEn(evento.clientX, evento.clientY)
  ejecutar('insertText', texto)
}

// Bloquea los formatos del navegador que el sitio no dibuja (Ctrl+I, Ctrl+U, tachado…). Se
// escucha el `beforeinput` nativo: el `onBeforeInput` de React no trae `inputType`.
export function useSoloFormatosPermitidos(editor: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const nodo = editor.current
    if (!nodo) return
    const revisar = (evento: InputEvent) => {
      if (esFormatoNoPermitido(evento.inputType)) evento.preventDefault()
    }
    nodo.addEventListener('beforeinput', revisar)
    return () => nodo.removeEventListener('beforeinput', revisar)
  }, [editor])
}
