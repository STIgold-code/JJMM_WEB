import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { AccesoAlBuscador } from './acceso-al-buscador'

describe('AccesoAlBuscador', () => {
  it('enlaza una sola vez al buscador y nombra la sección con su título', () => {
    const html = renderToStaticMarkup(<AccesoAlBuscador />)

    expect(html.match(/<a /g)).toHaveLength(1)
    expect(html).toContain('href="/blog/herramientas/codigo-de-producto-sunat"')
    expect(html).toContain('Buscar un código')
    expect(html).toMatch(/<aside[^>]*aria-labelledby="titulo-acceso-al-buscador"/)
    expect(html).toMatch(/<h2 id="titulo-acceso-al-buscador">Código de producto SUNAT/)
  })
})
