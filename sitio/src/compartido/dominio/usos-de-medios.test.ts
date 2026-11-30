import { describe, expect, it } from 'vitest'

import { errorDeImagenEnUso, idsEnTextoEnriquecido } from './usos-de-medios'

describe('idsEnTextoEnriquecido', () => {
  it('encuentra las imágenes insertadas en el contenido (Lexical), a cualquier profundidad', () => {
    const contenido = {
      root: {
        children: [
          { type: 'paragraph', children: [{ type: 'text', text: 'Hola' }] },
          { type: 'upload', relationTo: 'medios', value: 7 },
          {
            type: 'list',
            children: [{ type: 'upload', relationTo: 'medios', value: { id: 8 } }],
          },
          { type: 'upload', relationTo: 'otra', value: 9 },
          { type: 'upload', relationTo: 'medios', value: 7 },
        ],
      },
    }
    expect(idsEnTextoEnriquecido(contenido)).toEqual([7, 8])
  })

  it('un contenido vacío o con otra forma no tiene imágenes', () => {
    expect(idsEnTextoEnriquecido(null)).toEqual([])
    expect(idsEnTextoEnriquecido('texto')).toEqual([])
  })
})

describe('errorDeImagenEnUso', () => {
  it('dice dónde se usa la imagen, sin repetir un lugar', () => {
    expect(
      errorDeImagenEnUso([
        { medio: 4, lugar: 'blog', texto: 'Publicación «Cierre»' },
        { medio: 4, lugar: 'blog', texto: 'Publicación «Cierre»' },
      ]),
    ).toBe(
      'No se puede eliminar: la imagen se usa en un lugar (Publicación «Cierre»). Reemplázala allí primero.',
    )
    expect(
      errorDeImagenEnUso([
        { medio: 4, lugar: 'marca', texto: 'Logotipo del sitio' },
        { medio: 4, lugar: 'inicio', texto: 'Portada 1 del carrusel' },
      ]),
    ).toMatch(/en 2 lugares \(Logotipo del sitio; Portada 1 del carrusel\)/)
  })
})
