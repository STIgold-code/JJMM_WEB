import { describe, expect, it } from 'vitest'

import { formatearFechaDePublicacion } from '@/modulos/blog/dominio/fecha-de-publicacion'

import { fechaYHoraEnLima, instanteDeLima, leerFechaYHora } from './fecha-y-hora-en-lima'

describe('fecha y hora de publicación en Lima', () => {
  it('lee solo fechas y horas que existen, con el formato del campo', () => {
    expect(leerFechaYHora('2026-11-28T09:30')).toBe('2026-11-28T09:30')
    const invalidas = [
      '2026-02-30T10:00',
      '2026-11-28T24:00',
      '2026-11-28T10:60',
      '2026-11-28 10:00',
      '2026-11-28',
      '1999-12-31T23:59',
      '2026-11-28T10:00:00Z',
      20261128,
      null,
    ]
    for (const valor of invalidas) expect(leerFechaYHora(valor), String(valor)).toBeNull()
  })

  it('guarda la hora de Lima como instante UTC (UTC−5)', () => {
    expect(instanteDeLima('2026-11-28T09:30')).toBe('2026-11-28T14:30:00.000Z')
    expect(instanteDeLima('2026-12-31T23:30')).toBe('2027-01-01T04:30:00.000Z')
    expect(() => instanteDeLima('mañana')).toThrow(RangeError)
  })

  it('vuelve a la misma hora de Lima al leer, y el sitio muestra el mismo día', () => {
    for (const local of ['2026-11-28T00:00', '2026-11-28T23:59', '2026-01-01T19:00']) {
      const instante = instanteDeLima(local)
      expect(fechaYHoraEnLima(new Date(instante))).toBe(local)
      expect(formatearFechaDePublicacion(instante)?.iso).toBe(local.slice(0, 10))
    }
  })
})
