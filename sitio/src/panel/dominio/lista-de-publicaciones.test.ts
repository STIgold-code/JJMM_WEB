import { describe, expect, it } from 'vitest'

import { type PublicacionDeLaLista, paginaDePublicaciones } from './lista-de-publicaciones'

const fila = (id: number, datos: Partial<PublicacionDeLaLista> = {}): PublicacionDeLaLista => ({
  id,
  titulo: `Publicación ${id}`,
  categoria: 'Tributación',
  estado: 'publicada',
  fecha: `2026-11-${String(id).padStart(2, '0')}T14:00:00.000Z`,
  imagen: null,
  ...datos,
})

const TODAS = [
  fila(1),
  fila(2, { estado: 'borrador', titulo: 'Cronograma de diciembre' }),
  fila(3, { estado: 'publicada-con-cambios', categoria: 'Guías para tu empresa' }),
]

describe('paginaDePublicaciones', () => {
  it('cuenta los filtros y ordena de la más reciente a la más antigua', () => {
    const pagina = paginaDePublicaciones(TODAS, { filtro: 'todas', busqueda: '', pagina: 1 })
    expect(pagina.filtros.map((f) => f.cantidad)).toEqual([3, 2, 1])
    expect(pagina.publicaciones.map((p) => p.id)).toEqual([3, 2, 1])
  })

  it('«Publicadas» incluye las publicadas con cambios en borrador', () => {
    const pagina = paginaDePublicaciones(TODAS, { filtro: 'publicada', busqueda: '', pagina: 1 })
    expect(pagina.publicaciones.map((p) => p.id)).toEqual([3, 1])
    const borradores = paginaDePublicaciones(TODAS, { filtro: 'borrador', busqueda: '', pagina: 1 })
    expect(borradores.publicaciones.map((p) => p.id)).toEqual([2])
  })

  it('busca por título o categoría, sin tildes ni mayúsculas, y los conteos siguen la búsqueda', () => {
    const porCategoria = paginaDePublicaciones(TODAS, {
      filtro: 'todas',
      busqueda: 'GUIAS',
      pagina: 1,
    })
    expect(porCategoria.publicaciones.map((p) => p.id)).toEqual([3])
    expect(porCategoria.filtros.map((f) => f.cantidad)).toEqual([1, 1, 0])
    const porTitulo = paginaDePublicaciones(TODAS, {
      filtro: 'todas',
      busqueda: 'cronograma',
      pagina: 1,
    })
    expect(porTitulo.publicaciones.map((p) => p.id)).toEqual([2])
  })

  it('pagina de a 20 y lleva una página fuera de rango a la última', () => {
    const muchas = Array.from({ length: 45 }, (_, i) => fila(i + 1))
    const segunda = paginaDePublicaciones(muchas, { filtro: 'todas', busqueda: '', pagina: 2 })
    expect(segunda.publicaciones).toHaveLength(20)
    expect(segunda.paginacion).toMatchObject({ desde: 21, hasta: 40, total: 45 })
    const fuera = paginaDePublicaciones(muchas, { filtro: 'todas', busqueda: '', pagina: 9 })
    expect(fuera.paginacion.pagina).toBe(3)
    expect(fuera.publicaciones).toHaveLength(5)
  })
})
