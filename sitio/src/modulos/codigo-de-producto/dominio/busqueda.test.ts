import { describe, expect, it } from 'vitest'

import { buscarEnCatalogo, nivelExacto } from './busqueda'
import { catalogoDePrueba, codigosDe } from './prueba/catalogo-de-prueba'

const catalogo = catalogoDePrueba()
const buscar = (consulta: string) =>
  codigosDe(catalogo, buscarEnCatalogo(catalogo, consulta).indices)

describe('buscarEnCatalogo por nombre', () => {
  it('pone primero lo que empieza con lo escrito, luego el inicio de palabra y al final el resto', () => {
    // «Agua» y «Agua mineral» empiezan con «agua» (el más corto primero); «Hielo de agua» lo
    // tiene al inicio de una palabra y «Paraguas…» en medio de una.
    expect(buscar('agua')).toEqual(['50202301', '50202310', '50202302', '50202303'])
  })

  it('no distingue acentos ni mayúsculas', () => {
    expect(buscar('ÁGUA')).toEqual(buscar('agua'))
    expect(buscar('alcohólicas')).toEqual([])
    expect(buscar('refrescós')).toEqual(['50202306'])
  })

  it('exige todas las palabras, en cualquier orden', () => {
    expect(buscar('mineral agua')).toEqual(['50202310'])
    expect(buscar('agua cerveza')).toEqual([])
  })

  it('a igual puntaje ordena por el nombre más corto', () => {
    expect(buscar('computadores')).toEqual(['43211503', '43211507'])
  })

  it('devuelve las palabras buscadas para resaltarlas', () => {
    expect(buscarEnCatalogo(catalogo, '  Agua   Mineral ').fichas).toEqual(['agua', 'mineral'])
  })

  it('sin texto no devuelve nada', () => {
    expect(buscarEnCatalogo(catalogo, '   ')).toEqual({ indices: [], fichas: [] })
  })
})

describe('buscarEnCatalogo por código', () => {
  it('con solo dígitos busca por prefijo, en el orden del catálogo y sin resaltar', () => {
    expect(buscar('502023')).toEqual(['50202301', '50202302', '50202303', '50202306', '50202310'])
    expect(buscarEnCatalogo(catalogo, '5020').fichas).toEqual([])
    expect(buscar('50202306')).toEqual(['50202306'])
    expect(buscar('99')).toEqual([])
  })
})

describe('nivelExacto', () => {
  it('reconoce un segmento, una familia, una clase y el código de 8 dígitos de un nivel', () => {
    expect(nivelExacto(catalogo, '50')).toBe('50')
    expect(nivelExacto(catalogo, '5020')).toBe('5020')
    expect(nivelExacto(catalogo, ' 502023 ')).toBe('502023')
    expect(nivelExacto(catalogo, '50202300')).toBe('502023')
    expect(nivelExacto(catalogo, '50200000')).toBe('5020')
  })

  it('no ofrece nivel para un producto, un prefijo intermedio, texto o una clave inexistente', () => {
    expect(nivelExacto(catalogo, '50202306')).toBeNull()
    expect(nivelExacto(catalogo, '502')).toBeNull()
    expect(nivelExacto(catalogo, 'agua')).toBeNull()
    expect(nivelExacto(catalogo, '99')).toBeNull()
  })
})
