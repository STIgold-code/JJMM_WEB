import { describe, expect, it } from 'vitest'

import { estadoDePublicacion, TEXTOS_DEL_ESTADO } from './estado-de-publicacion'
import {
  filtrosDePublicaciones,
  leerConsultaDePublicaciones,
  puedeEliminarPublicaciones,
  rutaDePublicaciones,
  textoDeListaSinPublicaciones,
} from './publicaciones'

describe('consulta de publicaciones en la URL', () => {
  it('lee filtro, búsqueda y página, y descarta lo que no es válido', () => {
    expect(leerConsultaDePublicaciones({ filtro: 'borrador', q: '  igv ', pagina: '3' })).toEqual({
      filtro: 'borrador',
      busqueda: 'igv',
      pagina: 3,
    })
    expect(leerConsultaDePublicaciones({ filtro: 'x', pagina: '-1', q: ['a', 'b'] })).toEqual({
      filtro: 'todas',
      busqueda: 'a',
      pagina: 1,
    })
    expect(leerConsultaDePublicaciones({ q: 'x'.repeat(300) }).busqueda).toHaveLength(100)
  })

  it('arma la URL solo con lo que difiere de lo predeterminado', () => {
    expect(rutaDePublicaciones({ filtro: 'todas', pagina: 1 })).toBe('/panel/publicaciones')
    expect(rutaDePublicaciones({ filtro: 'publicada', busqueda: 'cierre de mes', pagina: 2 })).toBe(
      '/panel/publicaciones?filtro=publicada&q=cierre+de+mes&pagina=2',
    )
  })
})

describe('filtros y textos del listado', () => {
  it('cuenta todas como publicadas más borradores', () => {
    expect(filtrosDePublicaciones({ publicadas: 2, borradores: 1 })).toEqual([
      { valor: 'todas', texto: 'Todas', cantidad: 3 },
      { valor: 'publicada', texto: 'Publicadas', cantidad: 2 },
      { valor: 'borrador', texto: 'Borradores', cantidad: 1 },
    ])
  })

  it('explica el listado vacío según el filtro o la búsqueda', () => {
    expect(textoDeListaSinPublicaciones('borrador', '')).toBe('No tienes borradores pendientes.')
    expect(textoDeListaSinPublicaciones('todas', 'igv')).toBe(
      'Nada coincide con «igv». Prueba con otra palabra.',
    )
  })

  it('solo el administrador elimina', () => {
    expect(puedeEliminarPublicaciones('administrador')).toBe(true)
    expect(puedeEliminarPublicaciones('editor')).toBe(false)
  })
})

describe('estadoDePublicacion', () => {
  it('sale de la fila principal y de la última versión', () => {
    expect(estadoDePublicacion('draft', 'draft')).toBe('borrador')
    expect(estadoDePublicacion(null, undefined)).toBe('borrador')
    expect(estadoDePublicacion('published', 'published')).toBe('publicada')
    expect(estadoDePublicacion('published', 'draft')).toBe('publicada-con-cambios')
  })

  it('cada estado tiene su color fijo', () => {
    expect(TEXTOS_DEL_ESTADO.borrador.tono).toBe('en-curso')
    expect(TEXTOS_DEL_ESTADO.publicada.tono).toBe('listo')
    expect(TEXTOS_DEL_ESTADO['publicada-con-cambios'].insignia).toBe(
      'Publicada, con cambios en borrador',
    )
  })
})
