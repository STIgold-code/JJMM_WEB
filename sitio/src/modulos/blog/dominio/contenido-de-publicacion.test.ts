import { describe, expect, it } from 'vitest'

import {
  contenidoVacio,
  revisarContenido,
  textoPlanoDelContenido,
  tieneTextoVisible,
} from './contenido-de-publicacion'
import {
  cita,
  CONTENIDO_COMPLETO,
  elemento,
  enlace,
  imagen,
  lista,
  parrafo,
  raiz,
  texto,
  titulo,
} from './prueba/contenido-de-ejemplo'

const noSoportado = (valor: unknown) => expect(revisarContenido(valor).soportado).toBe(false)

describe('revisarContenido: lo que produce la barra del editor', () => {
  it('acepta todos los nodos de la barra y junta las imágenes', () => {
    expect(revisarContenido(CONTENIDO_COMPLETO)).toEqual({ soportado: true, imagenes: [7] })
  })

  it('acepta el contenido vacío de un borrador', () => {
    expect(revisarContenido(contenidoVacio())).toEqual({ soportado: true, imagenes: [] })
  })

  it('cuenta cada imagen una vez', () => {
    expect(revisarContenido(raiz(imagen(9), imagen(3), imagen(9)))).toEqual({
      soportado: true,
      imagenes: [3, 9],
    })
  })
})

describe('revisarContenido: lo que el panel no sabe editar', () => {
  it('rechaza nodos desconocidos y bloques fuera de lugar', () => {
    noSoportado(raiz({ type: 'script', version: 1, text: 'alert(1)' }))
    noSoportado(raiz({ type: 'block', version: 2, fields: { blockType: 'x' } }))
    noSoportado(raiz(parrafo({ type: 'autolink', version: 2, children: [] })))
    noSoportado(raiz(texto('suelto')))
    noSoportado(raiz(parrafo(parrafo(texto('anidado')))))
    noSoportado(raiz(parrafo(imagen(7))))
  })

  it('rechaza títulos que el artículo no usa, listas de tareas y listas anidadas', () => {
    noSoportado(raiz(titulo('h1' as 'h2', texto('Uno'))))
    noSoportado(raiz({ ...lista('bullet', 'a'), listType: 'check' }))
    noSoportado(raiz({ ...lista('bullet', 'a'), tag: 'ol' }))
    noSoportado(raiz({ ...lista('bullet'), children: [elemento(1, lista('bullet', 'b'))] }))
  })

  it('rechaza formatos, estilos, alineación, sangría y claves desconocidas', () => {
    noSoportado(raiz(parrafo(texto('subrayado', 8))))
    noSoportado(raiz(parrafo({ ...texto('rojo'), style: 'color: red' })))
    noSoportado(raiz({ ...parrafo(texto('centro')), format: 'center' }))
    noSoportado(raiz({ ...parrafo(texto('sangría')), indent: 1 }))
    noSoportado(raiz({ ...parrafo(texto('x')), $: { estado: 1 } }))
    noSoportado(raiz({ ...cita(texto('x')), onclick: 'alert(1)' }))
    noSoportado(raiz(parrafo({ ...texto('x'), mode: 'token' })))
  })

  it('rechaza enlaces peligrosos, internos de Payload o con la pestaña equivocada', () => {
    noSoportado(raiz(parrafo(enlace('javascript:alert(1)', false, texto('x')))))
    noSoportado(raiz(parrafo(enlace('data:text/html,x', false, texto('x')))))
    noSoportado(raiz(parrafo(enlace('https://sunat.gob.pe', false, texto('x')))))
    noSoportado(raiz(parrafo(enlace('/guia', true, texto('x')))))
    const interno = enlace('/guia', false, texto('x'))
    noSoportado(raiz(parrafo({ ...interno, fields: { linkType: 'internal', doc: { value: 1 } } })))
    noSoportado(raiz(parrafo({ ...interno, fields: { linkType: 'custom', url: '/guia' } })))
    noSoportado(raiz(parrafo(enlace('/guia', false))))
  })

  it('rechaza imágenes que no son de Imágenes o sin un id válido', () => {
    noSoportado(raiz({ ...imagen(7), relationTo: 'usuarios' }))
    noSoportado(raiz(imagen('7')))
    noSoportado(raiz(imagen({ id: 7, url: '/api/medios/file/a.png' })))
    noSoportado(raiz(imagen(-1)))
    noSoportado(raiz({ ...imagen(7), fields: { alt: 'otro' } }))
    noSoportado(raiz({ ...imagen(7), id: 'no-es-un-id' }))
  })

  it('rechaza lo que no es un estado de Lexical', () => {
    for (const valor of [null, 'texto', [], {}, { root: [] }, { root: { type: 'root' } }])
      noSoportado(valor)
  })
})

describe('revisarContenido: topes de tamaño', () => {
  it('rechaza demasiados nodos', () => {
    const parrafos = Array.from({ length: 2600 }, () => parrafo(texto('x')))
    expect(revisarContenido(raiz(...parrafos))).toEqual({ soportado: false, motivo: 'grande' })
  })

  it('rechaza demasiados caracteres', () => {
    const largo = raiz(parrafo(texto('a'.repeat(100_001))))
    expect(revisarContenido(largo)).toEqual({ soportado: false, motivo: 'grande' })
  })
})

describe('textoPlanoDelContenido', () => {
  it('saca el texto bloque por bloque, también de nodos que el editor no admite', () => {
    const raro = raiz(
      parrafo(texto('Uno '), texto('dos', 1)),
      { type: 'block', fields: {}, children: [{ type: 'text', text: 'Tres' }] },
      parrafo(texto('  ')),
    )
    expect(textoPlanoDelContenido(raro)).toEqual(['Uno dos', 'Tres'])
    expect(textoPlanoDelContenido(null)).toEqual([])
  })
})

describe('tieneTextoVisible', () => {
  it('pide texto o una imagen para publicar', () => {
    expect(tieneTextoVisible(contenidoVacio())).toBe(false)
    expect(tieneTextoVisible(raiz(parrafo(texto('   '))))).toBe(false)
    expect(tieneTextoVisible(raiz(parrafo(texto('Hola'))))).toBe(true)
    expect(tieneTextoVisible(raiz(imagen(7)))).toBe(true)
  })
})
