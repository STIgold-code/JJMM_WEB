import { describe, expect, it } from 'vitest'

import { buscarConTerminos } from './busqueda-con-termino'
import { catalogoDePrueba, codigosDe } from './prueba/catalogo-de-prueba'

const catalogo = catalogoDePrueba()
// Clave: palabra ya normalizada; valor: término del catálogo tal como se muestra.
const TERMINOS: ReadonlyMap<string, string> = new Map([
  ['gaseosa', 'refrescos'],
  ['laptop', 'computadores notebook'],
  ['agua', 'agua mineral'],
])

describe('buscarConTerminos', () => {
  it('sin resultados para la palabra, busca el término del catálogo y lo avisa', () => {
    const busqueda = buscarConTerminos(catalogo, 'Gaseosa', TERMINOS)

    expect(codigosDe(catalogo, busqueda.indices)).toEqual(['50202306'])
    expect(busqueda.fichas).toEqual(['refrescos'])
    expect(busqueda.aviso).toEqual({ tipo: 'reemplazo', escrito: 'Gaseosa', termino: 'refrescos' })
  })

  it('con resultados para la palabra, los muestra y sugiere el término', () => {
    const busqueda = buscarConTerminos(catalogo, 'agua', TERMINOS)

    expect(codigosDe(catalogo, busqueda.indices)[0]).toBe('50202301')
    expect(busqueda.aviso).toEqual({ tipo: 'sugerencia', escrito: 'agua', termino: 'agua mineral' })
  })

  it('reconoce la palabra sin acentos, mayúsculas ni espacios sobrantes', () => {
    expect(buscarConTerminos(catalogo, '  LÁPTOP ', TERMINOS).aviso?.termino).toBe(
      'computadores notebook',
    )
  })

  it('sin equivalencia no hay aviso', () => {
    const busqueda = buscarConTerminos(catalogo, 'cerveza', TERMINOS)

    expect(busqueda.aviso).toBeNull()
    expect(codigosDe(catalogo, busqueda.indices)).toEqual(['50202201'])
    expect(buscarConTerminos(catalogo, 'gaseosa', new Map()).aviso).toBeNull()
  })

  it('no sugiere un término igual a lo escrito', () => {
    const terminos = new Map([['refrescos', 'Refrescos']])

    expect(buscarConTerminos(catalogo, 'refrescos', terminos).aviso).toBeNull()
  })
})
