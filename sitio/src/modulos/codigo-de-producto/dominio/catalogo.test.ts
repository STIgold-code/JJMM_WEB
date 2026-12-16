import { describe, expect, it } from 'vitest'

import { armarCatalogo, CatalogoInvalidoError, codigoCompleto, esClaveDeNivel } from './catalogo'
import {
  catalogoDePrueba,
  NIVELES_DE_PRUEBA,
  PRODUCTOS_DE_PRUEBA,
} from './prueba/catalogo-de-prueba'

describe('armarCatalogo', () => {
  it('ordena los hijos de cada nivel y agrupa los productos por clase', () => {
    const catalogo = catalogoDePrueba()

    expect(catalogo.hijos.get('')).toEqual(['43', '50'])
    expect(catalogo.hijos.get('5020')).toEqual(['502022', '502023'])
    expect(catalogo.productosPorClase.get('502023')).toHaveLength(5)
    expect(catalogo.niveles.get('502023')).toBe('Bebidas no alcohólicas')
    expect(catalogo.indicePorCodigo.get('50202306')).toBe(6)
  })

  it('compara los nombres sin acentos ni mayúsculas', () => {
    const catalogo = armarCatalogo(NIVELES_DE_PRUEBA, [
      { codigo: '50202306', nombre: 'Bebidas  Energéticas' },
    ])

    expect(catalogo.nombresComparables).toEqual(['bebidas energeticas'])
  })

  it('acepta los niveles y productos en cualquier orden', () => {
    const catalogo = armarCatalogo(
      [...NIVELES_DE_PRUEBA].reverse(),
      [...PRODUCTOS_DE_PRUEBA].reverse(),
    )

    expect(catalogo.productos[0]?.codigo).toBe('43211503')
    expect(catalogo.hijos.get('')).toEqual(['43', '50'])
  })

  it('rechaza un nivel repetido', () => {
    expect(() =>
      armarCatalogo([...NIVELES_DE_PRUEBA, { clave: '50', nombre: 'Otro' }], []),
    ).toThrow(CatalogoInvalidoError)
  })

  it('rechaza un nivel sin su nivel superior', () => {
    expect(() => armarCatalogo([{ clave: '5020', nombre: 'Bebidas' }], [])).toThrow(
      'El nivel 5020 no tiene su nivel superior 50.',
    )
  })

  it('rechaza un producto repetido o sin su clase', () => {
    const repetido = { codigo: '50202306', nombre: 'Refrescos' }
    expect(() => armarCatalogo(NIVELES_DE_PRUEBA, [repetido, repetido])).toThrow(
      'El producto 50202306 está repetido.',
    )
    expect(() =>
      armarCatalogo(NIVELES_DE_PRUEBA, [{ codigo: '50202401', nombre: 'Jugo' }]),
    ).toThrow('El producto 50202401 no tiene su clase 502024.')
  })
})

describe('claves y códigos', () => {
  it('reconoce las claves de 2, 4 y 6 dígitos', () => {
    expect(['50', '5020', '502023'].map(esClaveDeNivel)).toEqual([true, true, true])
    expect(['5', '502', '50202306', '5a', ''].map(esClaveDeNivel)).toEqual([
      false,
      false,
      false,
      false,
      false,
    ])
  })

  it('completa la clave con ceros hasta los 8 dígitos', () => {
    expect(codigoCompleto('502023')).toBe('50202300')
    expect(codigoCompleto('50')).toBe('50000000')
  })
})
