import { getPathMatch } from 'next/dist/shared/lib/router/utils/path-match'
import { matchHas, prepareDestination } from 'next/dist/shared/lib/router/utils/prepare-destination'
import { describe, expect, it } from 'vitest'

import {
  cabecerasDeIndexacion,
  esDireccionProvisional,
  leerDireccionOficial,
  redireccionesALaDireccionOficial,
} from './direccion-oficial'

const PROVISIONAL = new URL('https://web-production-bc6921c6.up.railway.app')
const DOMINIO = new URL('https://jjmm.com.pe')

// Aplica las reglas como Next al atender una petición: primero el `has` de host (sin puerto y
// en minúsculas) y después la ruta, con el mismo comparador y armado de destino.
function destinoDe(oficial: URL | null, host: string, ruta: string): string | null {
  for (const regla of redireccionesALaDireccionOficial(oficial)) {
    const peticion = { headers: { host } } as Parameters<typeof matchHas>[0]
    if (!matchHas(peticion, {}, regla.has, regla.missing)) continue
    const parametros = getPathMatch(regla.source, { strict: true, removeUnnamedParams: true })(ruta)
    if (!parametros) continue
    const { parsedDestination } = prepareDestination({
      appendParamsToQuery: false,
      destination: regla.destination,
      params: parametros,
      query: {},
    })
    return `${parsedDestination.protocol}//${parsedDestination.hostname}${parsedDestination.pathname}`
  }
  return null
}

describe('esDireccionProvisional', () => {
  it('reconoce las direcciones que asigna Railway', () => {
    expect(esDireccionProvisional(PROVISIONAL)).toBe(true)
    expect(esDireccionProvisional(new URL('https://OTRO.UP.RAILWAY.APP'))).toBe(true)
  })

  it('no confunde un dominio propio ni el servidor local', () => {
    for (const origen of [
      'https://jjmm.com.pe',
      'http://localhost:3000',
      'https://up.railway.app.jjmm.com.pe',
      'https://miup.railway.app',
    ])
      expect(esDireccionProvisional(new URL(origen)), origen).toBe(false)
  })
})

describe('leerDireccionOficial', () => {
  it('devuelve la URL configurada', () => {
    expect(leerDireccionOficial(' https://jjmm.com.pe ')?.origin).toBe('https://jjmm.com.pe')
  })

  it('sin valor o con uno que no es una URL no hay dirección oficial', () => {
    for (const valor of [undefined, '', '   ', 'jjmm.com.pe'])
      expect(leerDireccionOficial(valor), String(valor)).toBeNull()
  })
})

describe('cabecerasDeIndexacion', () => {
  it('con una dirección provisional, todo el sitio pide no indexarse', () => {
    const noIndexar = [{ key: 'X-Robots-Tag', value: 'noindex' }]
    expect(cabecerasDeIndexacion(PROVISIONAL)).toEqual([
      { source: '/', headers: noIndexar },
      { source: '/:ruta*', headers: noIndexar },
    ])
  })

  it('las reglas alcanzan la portada y cualquier página', () => {
    const comparadores = cabecerasDeIndexacion(PROVISIONAL).map((regla) =>
      getPathMatch(regla.source, { strict: true, removeUnnamedParams: true }),
    )
    for (const ruta of [
      '/',
      '/blog',
      '/blog/codigo-de-producto-sunat',
      '/blog/categoria/tributacion',
    ])
      expect(
        comparadores.some((coincide) => coincide(ruta)),
        ruta,
      ).toBe(true)
  })

  it('con el dominio propio, el servidor local o sin dirección, no agrega nada', () => {
    expect(cabecerasDeIndexacion(DOMINIO)).toEqual([])
    expect(cabecerasDeIndexacion(new URL('http://localhost:3000'))).toEqual([])
    expect(cabecerasDeIndexacion(null)).toEqual([])
  })
})

describe('redireccionesALaDireccionOficial', () => {
  it('con el dominio propio, la dirección de Railway lleva a la misma página del dominio', () => {
    const host = 'web-production-bc6921c6.up.railway.app'
    expect(destinoDe(DOMINIO, host, '/')).toBe('https://jjmm.com.pe/')
    expect(destinoDe(DOMINIO, host, '/blog/codigo-de-producto-sunat')).toBe(
      'https://jjmm.com.pe/blog/codigo-de-producto-sunat',
    )
    expect(destinoDe(DOMINIO, `${host}:443`, '/admin/planes')).toBe(
      'https://jjmm.com.pe/admin/planes',
    )
  })

  it('no toca las visitas que ya llegan por el dominio ni otros hosts', () => {
    for (const host of ['jjmm.com.pe', 'www.jjmm.com.pe', 'healthcheck.railway.app', 'localhost'])
      expect(destinoDe(DOMINIO, host, '/blog'), host).toBeNull()
  })

  it('son permanentes: los buscadores pasan la página al dominio', () => {
    for (const regla of redireccionesALaDireccionOficial(DOMINIO))
      expect(regla).toHaveProperty('permanent', true)
  })

  // Mientras la dirección oficial sea la de Railway no hay adónde redirigir (sería un bucle).
  it('con una dirección provisional o sin dirección, no redirige', () => {
    expect(redireccionesALaDireccionOficial(PROVISIONAL)).toEqual([])
    expect(redireccionesALaDireccionOficial(null)).toEqual([])
  })

  // En desarrollo y en el CI la regla existe, pero solo actúa sobre un host de Railway.
  it('con el servidor local como dirección oficial, una visita local no se redirige', () => {
    const local = new URL('http://localhost:3000')
    expect(destinoDe(local, 'localhost:3000', '/')).toBeNull()
    expect(destinoDe(local, 'localhost:3000', '/blog')).toBeNull()
  })
})
