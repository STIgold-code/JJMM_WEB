import { describe, expect, it } from 'vitest'

import { cookieSoloPorHttps, DURACION_DE_LA_SESION_EN_SEGUNDOS } from './sesion'

describe('cookieSoloPorHttps', () => {
  it('en el sitio publicado por https la cookie solo viaja por https', () => {
    expect(cookieSoloPorHttps('https://sigemype.com', true)).toBe(true)
  })

  it('en el CI y en desarrollo (http://localhost) la cookie también viaja por http', () => {
    expect(cookieSoloPorHttps('http://localhost:3000', true)).toBe(false)
    expect(cookieSoloPorHttps('http://localhost:3000', false)).toBe(false)
  })

  it('sin la URL del sitio: https en producción, http en desarrollo', () => {
    expect(cookieSoloPorHttps(undefined, true)).toBe(true)
    expect(cookieSoloPorHttps('  ', true)).toBe(true)
    expect(cookieSoloPorHttps('no es una url', true)).toBe(true)
    expect(cookieSoloPorHttps(undefined, false)).toBe(false)
  })
})

describe('DURACION_DE_LA_SESION_EN_SEGUNDOS', () => {
  it('dura una jornada de trabajo (8 horas)', () => {
    expect(DURACION_DE_LA_SESION_EN_SEGUNDOS).toBe(28_800)
  })
})
