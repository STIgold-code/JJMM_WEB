import { describe, expect, it } from 'vitest'

import { buscarEnCatalogo } from '../dominio/busqueda'
import { repositorioCatalogoEnDisco } from './catalogo-en-disco'

const contar = (claves: Iterable<string>, largo: number) =>
  [...claves].filter((clave) => clave.length === largo).length

describe('catálogo en disco (archivos reales)', () => {
  it('carga y valida los 49 022 productos, 3 818 clases, 420 familias y 56 segmentos', async () => {
    const catalogo = await repositorioCatalogoEnDisco.obtener()

    expect(catalogo.productos).toHaveLength(49022)
    expect(contar(catalogo.niveles.keys(), 6)).toBe(3818)
    expect(contar(catalogo.niveles.keys(), 4)).toBe(420)
    expect(contar(catalogo.niveles.keys(), 2)).toBe(56)
    expect(catalogo.hijos.get('')).toHaveLength(56)
  })

  it('«refresco» encuentra 50202306', async () => {
    const catalogo = await repositorioCatalogoEnDisco.obtener()
    const { indices } = buscarEnCatalogo(catalogo, 'refresco')

    expect(indices.map((indice) => catalogo.productos[indice]?.codigo)).toContain('50202306')
  })

  it('lee el archivo una sola vez por proceso', async () => {
    const primera = repositorioCatalogoEnDisco.obtener()
    const segunda = repositorioCatalogoEnDisco.obtener()

    expect(await primera).toBe(await segunda)
  })
})
