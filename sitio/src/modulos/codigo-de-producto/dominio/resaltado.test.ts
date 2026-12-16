import { describe, expect, it } from 'vitest'

import { resaltarCoincidencias } from './resaltado'

describe('resaltarCoincidencias', () => {
  it('marca cada aparición de las palabras buscadas sobre el nombre original', () => {
    expect(resaltarCoincidencias('Agua mineral', ['agua'])).toEqual([
      { texto: 'Agua', resaltado: true },
      { texto: ' mineral', resaltado: false },
    ])
    expect(resaltarCoincidencias('Hielo de agua', ['agua', 'hielo'])).toEqual([
      { texto: 'Hielo', resaltado: true },
      { texto: ' de ', resaltado: false },
      { texto: 'agua', resaltado: true },
    ])
  })

  it('conserva acentos y mayúsculas del nombre aunque lo buscado no los tenga', () => {
    expect(resaltarCoincidencias('Teléfonos móviles', ['telefonos'])).toEqual([
      { texto: 'Teléfonos', resaltado: true },
      { texto: ' móviles', resaltado: false },
    ])
  })

  it('une coincidencias que se tocan o se superponen', () => {
    expect(resaltarCoincidencias('Bebidas', ['beb', 'bida'])).toEqual([
      { texto: 'Bebida', resaltado: true },
      { texto: 's', resaltado: false },
    ])
  })

  it('sin palabras o sin coincidencias devuelve el nombre entero sin marcar', () => {
    expect(resaltarCoincidencias('Refrescos', [])).toEqual([
      { texto: 'Refrescos', resaltado: false },
    ])
    expect(resaltarCoincidencias('Refrescos', ['agua'])).toEqual([
      { texto: 'Refrescos', resaltado: false },
    ])
  })
})
