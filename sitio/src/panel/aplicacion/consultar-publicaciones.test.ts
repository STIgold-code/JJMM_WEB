import { describe, expect, it } from 'vitest'

import {
  obtenerPublicaciones,
  type RepositorioDeLecturaDePublicaciones,
  type UltimaVersion,
} from './consultar-publicaciones'

const version = (id: number, datos: Partial<UltimaVersion> = {}): UltimaVersion => ({
  id,
  titulo: `Publicación ${id}`,
  categoria: 1,
  imagen: null,
  fechaDePublicacion: `2026-11-0${id}T14:00:00.000Z`,
  estado: 'published',
  ...datos,
})

const repositorio = (versiones: UltimaVersion[]): RepositorioDeLecturaDePublicaciones => ({
  listarUltimasVersiones: async () => versiones,
  listarEstadosPublicos: async () => [
    { id: 1, estado: 'published' },
    { id: 2, estado: 'published' },
    { id: 3, estado: 'draft' },
  ],
  nombresDeCategorias: async () => new Map([[1, 'Tributación']]),
  miniaturas: async (ids) =>
    ids
      .filter((id) => id !== 9)
      .map((id) => ({
        id,
        url: `/api/medios/file/${id}.png`,
        alt: '',
        nombre: '',
        ancho: 1,
        alto: 1,
      })),
})

describe('obtenerPublicaciones', () => {
  it('el estado sale de la fila pública y de la última versión; la categoría, por su nombre', async () => {
    const datos = await obtenerPublicaciones(
      repositorio([
        version(1),
        version(2, { estado: 'draft', imagen: 4 }),
        version(3, { estado: 'draft', imagen: 9 }),
      ]),
      { filtro: 'todas', busqueda: '', pagina: 1 },
    )
    expect(datos.hayPublicaciones).toBe(true)
    expect(datos.filas.map((f) => [f.id, f.estado, f.categoria])).toEqual([
      [3, 'borrador', 'Tributación'],
      [2, 'publicada-con-cambios', 'Tributación'],
      [1, 'publicada', 'Tributación'],
    ])
    // Una imagen que ya no está queda sin miniatura, pero se sabe que la tenía.
    expect(datos.filas[0]).toMatchObject({ imagen: null, conImagen: true })
    expect(datos.filas[1]?.imagen?.id).toBe(4)
  })

  it('sin publicaciones, el blog está vacío (no es «sin resultados»)', async () => {
    const datos = await obtenerPublicaciones(repositorio([]), {
      filtro: 'borrador',
      busqueda: 'x',
      pagina: 1,
    })
    expect(datos.hayPublicaciones).toBe(false)
    expect(datos.filas).toEqual([])
  })
})
