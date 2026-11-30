import { $createListItemNode, $createListNode } from '@lexical/list'
import { $createHeadingNode } from '@lexical/rich-text'
import { $createParagraphNode, $createTabNode, $createTextNode, $getRoot } from 'lexical'
import { describe, expect, it } from 'vitest'

import { revisarContenido } from '@/modulos/blog/dominio/contenido-de-publicacion'
import { CONTENIDO_COMPLETO } from '@/modulos/blog/dominio/prueba/contenido-de-ejemplo'
import {
  contenidoDelEditor,
  crearEditorDePrueba,
  escribirConLaBarra,
} from './prueba/editor-sin-navegador'

// El editor real (Lexical, sin navegador) con las funciones de la barra: lo que produce lo acepta
// el servidor (`revisarContenido`), también tras pasar por JSON como en la acción de servidor.
describe('lo que produce la barra del editor', () => {
  it('es contenido que el servidor acepta, con sus imágenes', () => {
    const editor = crearEditorDePrueba()
    escribirConLaBarra(editor)
    expect(revisarContenido(contenidoDelEditor(editor))).toEqual({ soportado: true, imagenes: [7] })
  })

  it('tiene los nodos de cada botón con la forma de Payload', () => {
    const editor = crearEditorDePrueba()
    escribirConLaBarra(editor)
    const texto = JSON.stringify(contenidoDelEditor(editor))
    for (const esperado of [
      '"type":"heading"',
      '"tag":"h2"',
      '"tag":"h3"',
      '"listType":"bullet"',
      '"listType":"number"',
      '"type":"quote"',
      '"format":1',
      '"format":2',
      '"fields":{"linkType":"custom","url":"https://www.sunat.gob.pe/","newTab":true}',
      '"fields":{"linkType":"custom","url":"/guia","newTab":false}',
      '"type":"upload","version":3',
      '"relationTo":"medios","value":7',
    ])
      expect(texto).toContain(esperado)
  })
})

describe('el contenido guardado', () => {
  it('vuelve igual de aceptable tras abrirlo en el editor y guardarlo', () => {
    const editor = crearEditorDePrueba()
    editor.setEditorState(editor.parseEditorState(JSON.stringify(CONTENIDO_COMPLETO)))
    const releido = contenidoDelEditor(editor)
    expect(revisarContenido(releido)).toEqual({ soportado: true, imagenes: [7] })
    expect(JSON.stringify(releido)).toContain('"id":"65f0c0ffee0000000000abcd"')
  })
})

describe('la normalización (lo pegado o lo que hacen los atajos)', () => {
  it('quita formatos, estilos, alineación, títulos y listas que el panel no admite', () => {
    const editor = crearEditorDePrueba()
    editor.update(
      () => {
        const subrayado = $createTextNode('subrayado')
          .setFormat(8 | 1)
          .setStyle('color: red')
        const centrado = $createParagraphNode().append(subrayado, $createTabNode())
        centrado.setFormat('center')
        const titulo = $createHeadingNode('h1').append($createTextNode('Uno'))
        const menor = $createHeadingNode('h5').append($createTextNode('Cinco'))
        const anidada = $createListNode('bullet').append(
          $createListItemNode().append($createTextNode('b')),
        )
        const tareas = $createListNode('check').append(
          $createListItemNode(true).append($createTextNode('a')),
          $createListItemNode().append(anidada),
        )
        $getRoot().clear().append(centrado, titulo, menor, tareas)
      },
      { discrete: true },
    )
    const contenido = contenidoDelEditor(editor)
    expect(revisarContenido(contenido)).toEqual({ soportado: true, imagenes: [] })
    const texto = JSON.stringify(contenido)
    expect(texto).toContain('"tag":"h2"')
    expect(texto).toContain('"tag":"h3"')
    expect(texto).not.toContain('color: red')
  })
})
