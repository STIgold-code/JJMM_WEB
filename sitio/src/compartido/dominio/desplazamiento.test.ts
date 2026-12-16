import { describe, expect, it } from 'vitest'

import { estaDesplazada, type UmbralDeDesplazamiento } from './desplazamiento'

const CABECERA: UmbralDeDesplazamiento = { entrada: 60, salida: 30 }

describe('estaDesplazada', () => {
  it('se activa al pasar el umbral de entrada', () => {
    expect(estaDesplazada(false, 60, CABECERA)).toBe(false)
    expect(estaDesplazada(false, 61, CABECERA)).toBe(true)
  })

  it('ya activa, sigue activa hasta bajar al umbral de salida', () => {
    expect(estaDesplazada(true, 45, CABECERA)).toBe(true)
    expect(estaDesplazada(true, 31, CABECERA)).toBe(true)
    expect(estaDesplazada(true, 30, CABECERA)).toBe(false)
  })

  // La cabecera compacta mide 16 px menos y acorta el documento: en una página que apenas pasa
  // el umbral, el desplazamiento cae por debajo de la entrada justo después de activarse.
  it('no oscila cuando activarse reduce el desplazamiento en 16 px', () => {
    const ACHIQUE = 16
    for (let maximo = 61; maximo <= 90; maximo += 1) {
      let activa = false
      let cambios = 0
      let y = maximo
      for (let paso = 0; paso < 20; paso += 1) {
        const siguiente = estaDesplazada(activa, y, CABECERA)
        if (siguiente !== activa) cambios += 1
        activa = siguiente
        y = activa ? Math.min(maximo, maximo - ACHIQUE) : maximo
      }
      expect(cambios, `scroll máximo ${maximo}`).toBe(1)
    }
  })

  it('con entrada y salida iguales se comporta como un umbral simple', () => {
    const SIMPLE: UmbralDeDesplazamiento = { entrada: 700, salida: 700 }
    expect(estaDesplazada(true, 700, SIMPLE)).toBe(false)
    expect(estaDesplazada(false, 701, SIMPLE)).toBe(true)
  })
})
