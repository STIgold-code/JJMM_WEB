import { describe, expect, it } from 'vitest'

import { crearLeerEquivalencias } from './leer-equivalencias'

describe('crearLeerEquivalencias', () => {
  it('devuelve las equivalencias del repositorio como clave de la palabra → término', async () => {
    const leer = crearLeerEquivalencias({
      listar: async () => [
        { palabra: 'laptop', termino: 'computadores notebook' },
        { palabra: 'celular', termino: 'teléfonos móviles' },
      ],
    })
    expect([...(await leer())]).toEqual([
      ['laptop', 'computadores notebook'],
      ['celular', 'teléfonos móviles'],
    ])
  })
})
