import { describe, expect, it } from 'vitest'

import { ERROR_DE_FORMULARIO } from './formularios'
import {
  mismoNombre,
  motivoParaNoEliminarCategoria,
  puedeEliminarTaxonomias,
  rutaPublica,
  validarTaxonomia,
} from './taxonomias'

describe('validarTaxonomia', () => {
  it('saca la dirección del nombre si no se escribe y toma el color de la lista', () => {
    expect(
      validarTaxonomia('etiqueta', { nombre: ' Cierre de mes ', slug: '', color: 'verde' }),
    ).toEqual({
      valido: true,
      datos: { nombre: 'Cierre de mes', slug: 'cierre-de-mes', color: 'verde' },
    })
  })

  it('una categoría no tiene color: lo que llegue se ignora', () => {
    const resultado = validarTaxonomia('categoria', {
      nombre: 'Tributación',
      slug: 'tributacion',
      color: 'x',
    })
    expect(resultado).toEqual({
      valido: true,
      datos: { nombre: 'Tributación', slug: 'tributacion', color: 'azul' },
    })
  })

  it('pone los errores en su campo', () => {
    expect(validarTaxonomia('categoria', { nombre: '', slug: 'Con Espacios' })).toEqual({
      valido: false,
      errores: {
        nombre: 'Escribe el nombre.',
        slug: 'Usa solo minúsculas, números y guiones. Por ejemplo «tributacion».',
      },
    })
  })

  it('rechaza un envío hostil entero', () => {
    for (const entrada of [null, { nombre: 3 }, { nombre: 'IGV', color: 'fucsia' }])
      expect(validarTaxonomia('etiqueta', entrada)).toEqual({
        valido: false,
        errores: { general: ERROR_DE_FORMULARIO },
      })
  })
})

describe('reglas de categorías y etiquetas', () => {
  it('una categoría en uso no se elimina y se dice cuántas publicaciones la usan', () => {
    expect(motivoParaNoEliminarCategoria(0)).toBeNull()
    expect(motivoParaNoEliminarCategoria(1)).toMatch(
      /^No se puede eliminar: 1 publicación la usa\./,
    )
    expect(motivoParaNoEliminarCategoria(3)).toMatch(/3 publicaciones la usan/)
  })

  it('solo el administrador elimina; los nombres se comparan sin tildes ni mayúsculas', () => {
    expect(puedeEliminarTaxonomias('editor')).toBe(false)
    expect(puedeEliminarTaxonomias('administrador')).toBe(true)
    expect(mismoNombre('Tributación', ' tributacion')).toBe(true)
  })

  it('cada una tiene su página en el blog', () => {
    expect(rutaPublica('categoria', 'tributacion')).toBe('/blog/categoria/tributacion')
    expect(rutaPublica('etiqueta', 'igv')).toBe('/blog/etiqueta/igv')
  })
})
