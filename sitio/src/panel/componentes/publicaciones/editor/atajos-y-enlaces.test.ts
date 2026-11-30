import {
  $createParagraphNode,
  $createTextNode,
  $getRoot,
  FORMAT_TEXT_COMMAND,
  type TextNode,
} from 'lexical'
import { describe, expect, it } from 'vitest'

import { revisarContenido } from '@/modulos/blog/dominio/contenido-de-publicacion'
import { $aplicarEnlace, $enlaceDeLaSeleccion, $quitarEnlace } from './comandos-del-editor'
import { camposDeEnlace } from './nodo-de-enlace'
import {
  $seleccionar,
  contenidoDelEditor,
  crearEditorDePrueba,
} from './prueba/editor-sin-navegador'

// Atajos que el panel no admite y el ciclo de un enlace, con el editor real sin navegador.
function fallar(): never {
  throw new Error('Falta un dato de la prueba')
}

function conUnParrafo(texto: string) {
  const editor = crearEditorDePrueba()
  editor.update(
    () => {
      $getRoot()
        .clear()
        .append($createParagraphNode().append($createTextNode(texto)))
    },
    { discrete: true },
  )
  // Selecciona dentro del nodo de texto que contiene `parte` y corre `paso` en la misma edición.
  const conSeleccion = <T>(parte: string, desde: number, hasta: number, paso: () => T): T => {
    let resultado: T | undefined
    editor.update(
      () => {
        const nodo: TextNode | undefined = $getRoot()
          .getAllTextNodes()
          .find((t) => t.getTextContent().includes(parte))
        $seleccionar(nodo ?? fallar(), desde, hasta)
        resultado = paso()
      },
      { discrete: true },
    )
    return resultado ?? fallar()
  }
  return { editor, conSeleccion }
}

const contenido = (editor: ReturnType<typeof crearEditorDePrueba>) =>
  JSON.stringify(contenidoDelEditor(editor))

describe('atajos de formato', () => {
  it('Ctrl+U, tachado y código no hacen nada; negrita sí', () => {
    const { editor, conSeleccion } = conUnParrafo('Texto de prueba')
    conSeleccion('Texto', 0, 5, () => {
      for (const formato of ['underline', 'strikethrough', 'code', 'subscript', 'bold'] as const)
        editor.dispatchCommand(FORMAT_TEXT_COMMAND, formato)
      return true
    })
    expect(contenido(editor)).toContain('"format":1')
    expect(contenido(editor)).not.toMatch(/"format":(?:[4-9]|\d\d)/)
    expect(revisarContenido(contenidoDelEditor(editor)).soportado).toBe(true)
  })
})

describe('enlaces', () => {
  it('se ponen en lo seleccionado, se cambian donde está el cursor y se quitan', () => {
    const { editor, conSeleccion } = conUnParrafo('Consulta la guía de clientes')
    const campos = (url: string) => camposDeEnlace(url) ?? fallar()
    expect(conSeleccion('guía', 12, 16, () => $aplicarEnlace(campos('/guia')))).toBe(true)
    expect(contenido(editor)).toContain('"url":"/guia","newTab":false')
    const cambiado = conSeleccion('guía', 1, 1, () => {
      $aplicarEnlace(campos('https://www.sunat.gob.pe/'))
      return $enlaceDeLaSeleccion()?.getCampos().url
    })
    expect(cambiado).toBe('https://www.sunat.gob.pe/')
    expect(contenido(editor)).toContain('"newTab":true')
    conSeleccion('guía', 1, 1, () => {
      $quitarEnlace()
      return true
    })
    expect(contenido(editor)).not.toContain('"type":"link"')
    expect(contenido(editor)).toContain('Consulta la guía de clientes')
  })

  it('sin texto seleccionado no se crea un enlace vacío', () => {
    const { editor, conSeleccion } = conUnParrafo('Hola')
    expect(
      conSeleccion('Hola', 2, 2, () => $aplicarEnlace(camposDeEnlace('/guia') ?? fallar())),
    ).toBe(false)
    expect(contenido(editor)).not.toContain('"type":"link"')
  })
})
