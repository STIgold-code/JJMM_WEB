import { describe, expect, it } from 'vitest'

import { filaDeProducto } from './fila-de-producto'
import { catalogoDePrueba } from './prueba/catalogo-de-prueba'

const catalogo = catalogoDePrueba()

describe('filaDeProducto', () => {
  it('lleva el código, el nombre resaltado, «Segmento › Clase», la anatomía y el código de la clase', () => {
    const indice = catalogo.indicePorCodigo.get('50202310') ?? -1
    const fila = filaDeProducto(catalogo, indice, ['mineral'])

    expect(fila.codigo).toBe('50202310')
    expect(fila.nombre).toBe('Agua mineral')
    expect(fila.tramos).toEqual([
      { texto: 'Agua ', resaltado: false },
      { texto: 'mineral', resaltado: true },
    ])
    expect(fila.camino).toBe('Alimentos, bebidas y tabaco › Bebidas no alcohólicas')
    expect(fila.anatomia.map(({ clave }) => clave)).toEqual(['50', '5020', '502023', '50202310'])
    expect(fila.codigoDeClase).toBe('50202300')
  })
})
