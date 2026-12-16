import { describe, expect, it } from 'vitest'

import { armarCatalogo, type Catalogo } from '../dominio/catalogo'
import { catalogoDePrueba, NIVELES_DE_PRUEBA } from '../dominio/prueba/catalogo-de-prueba'
import { crearBuscarCodigos } from './buscar-codigos'

const conCatalogo = (catalogo: Catalogo) => crearBuscarCodigos({ obtener: async () => catalogo })
const buscar = conCatalogo(catalogoDePrueba())
const SIN_TERMINOS: ReadonlyMap<string, string> = new Map()
const codigos = (filas: readonly { codigo: string }[]) => filas.map(({ codigo }) => codigo)

describe('buscarCodigos', () => {
  it('arma las filas visibles con el conteo total y el texto para lectores de pantalla', async () => {
    const resultado = await buscar('agua', 25, SIN_TERMINOS)

    expect(resultado.total).toBe(4)
    expect(codigos(resultado.filas)).toEqual(['50202301', '50202310', '50202302', '50202303'])
    expect(resultado.filas[0]?.tramos).toEqual([{ texto: 'Agua', resaltado: true }])
    expect(resultado.conteo).toBe('4 códigos · se muestran 4')
    expect(resultado.estado).toBe('4 resultados para agua.')
    expect(resultado.siguiente).toBeNull()
    expect(resultado.nivel).toBeNull()
  })

  it('busca por prefijo de código', async () => {
    const resultado = await buscar('5020', 25, SIN_TERMINOS)

    expect(resultado.total).toBe(6)
    expect(resultado.estado).toBe('6 resultados para 5020.')
  })

  it('ofrece ir al nivel cuando el código nombra uno entero', async () => {
    const resultado = await buscar('50202300', 25, SIN_TERMINOS)

    expect(resultado.nivel).toEqual({
      clave: '502023',
      codigo: '50202300',
      nombre: 'Bebidas no alcohólicas',
    })
  })

  it('sin resultados lo dice en el texto de estado', async () => {
    const resultado = await buscar('xilófono', 25, SIN_TERMINOS)

    expect(resultado.total).toBe(0)
    expect(resultado.filas).toEqual([])
    expect(resultado.estado).toBe('Sin resultados para xilófono.')
  })

  it('aplica las equivalencias: reemplaza sin resultados y sugiere con resultados', async () => {
    const terminos = new Map([
      ['gaseosa', 'refrescos'],
      ['cerveza', 'bebidas alcohólicas'],
    ])

    const gaseosa = await buscar('gaseosa', 25, terminos)
    expect(codigos(gaseosa.filas)).toEqual(['50202306'])
    expect(gaseosa.aviso).toEqual({ tipo: 'reemplazo', escrito: 'gaseosa', termino: 'refrescos' })

    const cerveza = await buscar('cerveza', 25, terminos)
    expect(codigos(cerveza.filas)).toEqual(['50202201'])
    expect(cerveza.aviso).toEqual({
      tipo: 'sugerencia',
      escrito: 'cerveza',
      termino: 'bebidas alcohólicas',
    })
  })
})

describe('paginado de 25', () => {
  const productos = Array.from({ length: 60 }, (_, posicion) => ({
    codigo: `502023${String(posicion + 20)}`,
    nombre: `Agua ${posicion}`,
  }))
  const buscarEnGrande = conCatalogo(armarCatalogo(NIVELES_DE_PRUEBA, productos))

  it('corta en la cantidad pedida y calcula el siguiente tramo', async () => {
    const primera = await buscarEnGrande('agua', 25, SIN_TERMINOS)
    expect(primera.filas).toHaveLength(25)
    expect(primera.conteo).toBe('60 códigos · se muestran 25')
    expect(primera.siguiente).toEqual({ cantidad: 50, faltan: 25, primera: 26 })

    const segunda = await buscarEnGrande('agua', 50, SIN_TERMINOS)
    expect(segunda.filas).toHaveLength(50)
    expect(segunda.siguiente).toEqual({ cantidad: 75, faltan: 10, primera: 51 })

    const todo = await buscarEnGrande('agua', 75, SIN_TERMINOS)
    expect(todo.filas).toHaveLength(60)
    expect(todo.siguiente).toBeNull()
  })
})
