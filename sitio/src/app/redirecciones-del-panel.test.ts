import { getPathMatch } from 'next/dist/shared/lib/router/utils/path-match'
import { prepareDestination } from 'next/dist/shared/lib/router/utils/prepare-destination'
import { describe, expect, it } from 'vitest'

import { RUTA_DE_INGRESO, RUTA_DEL_INICIO } from '@/panel/dominio/rutas-del-panel'

import { REDIRECCIONES_DEL_PANEL } from './redirecciones-del-panel'

// Aplica las reglas con el mismo comparador y el mismo armado de destino que usa Next al
// atender una petición (`strict` y sin parámetros anónimos, como `server-utils.js`), para
// probar lo que de verdad responde el servidor y no solo el texto de cada regla.
function destinoDe(ruta: string, consulta: Record<string, string> = {}): string | null {
  for (const regla of REDIRECCIONES_DEL_PANEL) {
    const parametros = getPathMatch(regla.source, { strict: true, removeUnnamedParams: true })(ruta)
    if (!parametros) continue
    const { parsedDestination } = prepareDestination({
      appendParamsToQuery: false,
      destination: regla.destination,
      params: parametros,
      query: consulta,
    })
    const busqueda = new URLSearchParams(
      Object.entries(parsedDestination.query).map(([clave, valor]) => [clave, String(valor)]),
    ).toString()
    return `${parsedDestination.pathname}${busqueda ? `?${busqueda}` : ''}`
  }
  return null
}

describe('REDIRECCIONES_DEL_PANEL', () => {
  it('la base del panel propio es /admin', () => {
    expect(RUTA_DEL_INICIO).toBe('/admin')
  })

  it('/panel lleva al inicio del panel en /admin', () => {
    expect(destinoDe('/panel')).toBe(RUTA_DEL_INICIO)
  })

  it('cada pantalla de /panel lleva a la misma pantalla bajo /admin, con su consulta', () => {
    expect(destinoDe('/panel/planes')).toBe('/admin/planes')
    expect(destinoDe('/panel/planes/12')).toBe('/admin/planes/12')
    expect(destinoDe('/panel/ingreso')).toBe(RUTA_DE_INGRESO)
    expect(destinoDe('/panel/mensajes', { filtro: 'todos', mensaje: '7' })).toBe(
      '/admin/mensajes?filtro=todos&mensaje=7',
    )
  })

  it('no toca las imágenes estáticas de public/panel/, que usan los dos paneles', () => {
    for (const archivo of ['logo-jjmm.png', 'marca-jjmm.png', 'sello-jjmm.png', 'acceso-jjmm.webp'])
      expect(destinoDe(`/panel/${archivo}`), archivo).toBeNull()
  })

  it('no toca otras rutas del sitio', () => {
    for (const ruta of ['/', '/paneles', '/admin', '/admin/planes', '/blog/panel'])
      expect(destinoDe(ruta), ruta).toBeNull()
  })

  // /panel se usó solo unos días: una redirección temporal no queda guardada en los
  // navegadores, así la dirección vieja se puede volver a usar si algún día hace falta.
  it('son temporales (307), no permanentes', () => {
    for (const regla of REDIRECCIONES_DEL_PANEL) {
      expect(regla, regla.source).toHaveProperty('permanent', false)
      expect(regla, regla.source).not.toHaveProperty('statusCode')
    }
  })
})
