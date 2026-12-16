import { describe, expect, it } from 'vitest'

import { normalizarTexto } from './texto'

describe('normalizarTexto', () => {
  it('quita acentos y pasa a minúsculas', () => {
    expect(normalizarTexto('Teléfonos Móviles')).toBe('telefonos moviles')
  })

  it('conserva la ñ como n y los dígitos', () => {
    expect(normalizarTexto('Piña 50202306')).toBe('pina 50202306')
  })

  it('deja espacios simples y sin bordes', () => {
    expect(normalizarTexto('  computadores \t notebook  ')).toBe('computadores notebook')
  })
})
