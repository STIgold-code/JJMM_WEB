import { describe, expect, it } from 'vitest'

import { usosDeTaxonomias } from './usos-de-taxonomias'

describe('usosDeTaxonomias', () => {
  it('cuenta cada publicación una vez, sumando lo público y el último borrador', () => {
    const usos = usosDeTaxonomias([
      // Publicación 1: publicada en «Tributación» (1) y su borrador la pasa a «Guías» (2).
      { publicacion: 1, categoria: 1, etiquetas: [10] },
      { publicacion: 1, categoria: 2, etiquetas: [10, 11] },
      // Publicación 2: borrador sin categoría todavía.
      { publicacion: 2, categoria: null, etiquetas: [] },
      { publicacion: 3, categoria: 1, etiquetas: [11] },
    ])
    expect(Object.fromEntries(usos.categorias)).toEqual({ 1: 2, 2: 1 })
    expect(Object.fromEntries(usos.etiquetas)).toEqual({ 10: 1, 11: 2 })
  })
})
