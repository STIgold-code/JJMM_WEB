import { describe, expect, it } from 'vitest'

import { migasDelListado, migasDeLaPublicacion, textoDeCantidad } from './migas-del-blog'

describe('migasDeLaPublicacion', () => {
  it('lleva al blog y a la categoría, los dos enlazados, sin repetir la publicación', () => {
    expect(migasDeLaPublicacion('Blog', { nombre: 'Tributación', slug: 'tributacion' })).toEqual([
      { nombre: 'Blog', ruta: '/blog' },
      { nombre: 'Tributación', ruta: '/blog/categoria/tributacion' },
    ])
  })

  it('sin categoría solo vuelve al blog', () => {
    expect(migasDeLaPublicacion('Novedades', null)).toEqual([
      { nombre: 'Novedades', ruta: '/blog' },
    ])
  })

  it('usa el título del blog del panel y, si está vacío, «Blog»', () => {
    expect(migasDeLaPublicacion('  ', null)).toEqual([{ nombre: 'Blog', ruta: '/blog' }])
  })
})

describe('migasDelListado', () => {
  it('Blog › nombre, con el nombre como página actual (sin ruta)', () => {
    expect(migasDelListado('Blog', 'SUNAT')).toEqual([
      { nombre: 'Blog', ruta: '/blog' },
      { nombre: 'SUNAT', ruta: null },
    ])
  })
})

describe('textoDeCantidad', () => {
  it('cuenta las publicaciones en singular y plural', () => {
    expect(textoDeCantidad(1)).toBe('1 publicación')
    expect(textoDeCantidad(12)).toBe('12 publicaciones')
  })

  it('sin publicaciones no hay línea: el estado vacío ya lo dice', () => {
    expect(textoDeCantidad(0)).toBeNull()
  })
})
