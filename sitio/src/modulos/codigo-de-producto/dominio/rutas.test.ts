import { describe, expect, it } from 'vitest'

import { rutaDeBusqueda, tituloDeBusqueda } from './rutas'

describe('tituloDeBusqueda', () => {
  it('una búsqueda se comparte con lo que se buscó', () => {
    expect(tituloDeBusqueda('gaseosa')).toBe('Código de producto SUNAT: gaseosa')
  })

  it('sin búsqueda es el nombre del buscador', () => {
    expect(tituloDeBusqueda('')).toBe('Código de producto SUNAT')
  })
})

describe('rutaDeBusqueda', () => {
  it('sin búsqueda es la raíz del buscador, sin consulta', () => {
    expect(rutaDeBusqueda('')).toBe('/blog/herramientas/codigo-de-producto-sunat')
  })

  it('con búsqueda la lleva en la consulta', () => {
    expect(rutaDeBusqueda('agua mineral')).toBe(
      '/blog/herramientas/codigo-de-producto-sunat?q=agua+mineral',
    )
  })
})
