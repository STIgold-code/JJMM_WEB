import { describe, expect, it } from 'vitest'

import {
  clavePorPalabra,
  errorDePalabra,
  errorDeTermino,
  limpiarPalabra,
  limpiarTermino,
  mapaDeEquivalencias,
} from './equivalencia'

describe('limpiarPalabra y limpiarTermino', () => {
  it('la palabra se guarda sin espacios sobrantes y en minúsculas', () => {
    expect(limpiarPalabra('  Gaseosa  ')).toBe('gaseosa')
    expect(limpiarPalabra('Agua   Mineral')).toBe('agua mineral')
    expect(limpiarPalabra('CELULÁR')).toBe('celulár')
  })

  it('el término se guarda sin espacios sobrantes, con sus mayúsculas y acentos', () => {
    expect(limpiarTermino('  Teléfonos   móviles ')).toBe('Teléfonos móviles')
  })
})

describe('clavePorPalabra', () => {
  it('dos palabras que solo difieren en acentos o mayúsculas tienen la misma clave', () => {
    expect(clavePorPalabra('Celulár')).toBe(clavePorPalabra('celular'))
    expect(clavePorPalabra(' Agua  Mineral ')).toBe('agua mineral')
  })
})

describe('errorDePalabra', () => {
  it('acepta una palabra de 2 a 60 caracteres', () => {
    expect(errorDePalabra('tv')).toBeNull()
    expect(errorDePalabra('gaseosa')).toBeNull()
    expect(errorDePalabra('a'.repeat(60))).toBeNull()
  })

  it('pide la palabra si está vacía', () => {
    expect(errorDePalabra('')).toBe('Escribe la palabra.')
  })

  it('rechaza menos de 2 o más de 60 caracteres', () => {
    expect(errorDePalabra('a')).toBe('Usa al menos 2 caracteres.')
    expect(errorDePalabra('a'.repeat(61))).toBe('Es demasiado larga: usa hasta 60 caracteres.')
  })

  it('rechaza una palabra hecha solo de dígitos, que el buscador lee como un código', () => {
    const error = 'Escribe una palabra: lo que tiene solo números se busca como código.'
    expect(errorDePalabra('5020')).toBe(error)
    expect(errorDePalabra('50 20')).toBe(error)
    expect(errorDePalabra('4k')).toBeNull()
  })
})

describe('errorDeTermino', () => {
  it('acepta un término de 2 a 80 caracteres', () => {
    expect(errorDeTermino('refrescos')).toBeNull()
    expect(errorDeTermino('a'.repeat(80))).toBeNull()
  })

  it('pide el término y rechaza menos de 2 o más de 80 caracteres', () => {
    expect(errorDeTermino('')).toBe('Escribe el término del catálogo.')
    expect(errorDeTermino('a')).toBe('Usa al menos 2 caracteres.')
    expect(errorDeTermino('a'.repeat(81))).toBe('Es demasiado largo: usa hasta 80 caracteres.')
  })
})

describe('mapaDeEquivalencias', () => {
  it('une la clave de cada palabra con su término', () => {
    const mapa = mapaDeEquivalencias([
      { palabra: 'gaseosa', termino: 'refrescos' },
      { palabra: 'Celulár', termino: 'teléfonos móviles' },
    ])
    expect(mapa.get('gaseosa')).toBe('refrescos')
    expect(mapa.get('celular')).toBe('teléfonos móviles')
    expect(mapa.size).toBe(2)
  })

  it('sin equivalencias, el mapa queda vacío', () => {
    expect(mapaDeEquivalencias([]).size).toBe(0)
  })
})
