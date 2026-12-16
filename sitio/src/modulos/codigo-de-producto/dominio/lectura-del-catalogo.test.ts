import { describe, expect, it } from 'vitest'

import { CatalogoInvalidoError } from './catalogo'
import { leerNiveles, leerProductos } from './lectura-del-catalogo'

describe('leerNiveles', () => {
  it('lee una fila clave⇥nombre por línea e ignora el salto final', () => {
    expect(leerNiveles('50\tAlimentos, bebidas y tabaco\n5020\tBebidas\n')).toEqual([
      { clave: '50', nombre: 'Alimentos, bebidas y tabaco' },
      { clave: '5020', nombre: 'Bebidas' },
    ])
  })

  it('tolera saltos de línea de Windows y une el nombre en NFC', () => {
    const descompuesto = 'Bebidas no alcoho\u0301licas'
    expect(leerNiveles(`502023\t${descompuesto}\r\n`)).toEqual([
      { clave: '502023', nombre: 'Bebidas no alcohólicas' },
    ])
  })

  it('rechaza una clave que no es de 2, 4 o 6 dígitos', () => {
    expect(() => leerNiveles('502\tBebidas\n')).toThrow(
      'Línea 1 de niveles: «502» no es una clave de nivel.',
    )
  })

  it('rechaza una línea sin tabulador, sin nombre o vacía', () => {
    expect(() => leerNiveles('50 Alimentos\n')).toThrow(CatalogoInvalidoError)
    expect(() => leerNiveles('50\t  \n')).toThrow('Línea 1 de niveles: falta el nombre.')
    expect(() => leerNiveles('50\tAlimentos\n\n5020\tBebidas\n')).toThrow(
      'Línea 2 de niveles: falta el tabulador entre la clave y el nombre.',
    )
  })
})

describe('leerProductos', () => {
  it('lee códigos de 8 dígitos con su nombre', () => {
    expect(leerProductos('50202306\tRefrescos\n')).toEqual([
      { codigo: '50202306', nombre: 'Refrescos' },
    ])
  })

  it('rechaza un código que no tiene 8 dígitos', () => {
    expect(() => leerProductos('50202306\tRefrescos\n5020230\tAgua\n')).toThrow(
      'Línea 2 de productos: «5020230» no es un código de 8 dígitos.',
    )
  })
})
