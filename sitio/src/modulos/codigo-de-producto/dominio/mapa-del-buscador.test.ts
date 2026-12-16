import { describe, expect, it } from 'vitest'

import { rutasDelMapaDelBuscador } from './mapa-del-buscador'

describe('rutasDelMapaDelBuscador', () => {
  it('pone primero la raíz y luego cada nivel en orden de clave', () => {
    expect(rutasDelMapaDelBuscador(['5020', '50', '502023'])).toEqual([
      '/blog/herramientas/codigo-de-producto-sunat',
      '/blog/herramientas/codigo-de-producto-sunat/50',
      '/blog/herramientas/codigo-de-producto-sunat/5020',
      '/blog/herramientas/codigo-de-producto-sunat/502023',
    ])
  })

  it('sin niveles deja solo la raíz', () => {
    expect(rutasDelMapaDelBuscador([])).toEqual(['/blog/herramientas/codigo-de-producto-sunat'])
  })
})
