import { describe, expect, it } from 'vitest'

import { estaDesactualizada, leerVersionDeGlobal } from './version-de-global'

describe('leerVersionDeGlobal', () => {
  it('acepta la fecha ISO que el formulario cargó, o null si la global nunca se guardó', () => {
    expect(leerVersionDeGlobal('2026-11-28T10:00:00.000Z')).toBe('2026-11-28T10:00:00.000Z')
    expect(leerVersionDeGlobal(null)).toBeNull()
  })

  it('cualquier otra cosa es inválida (undefined)', () => {
    expect(leerVersionDeGlobal('ayer')).toBeUndefined()
    expect(leerVersionDeGlobal(undefined)).toBeUndefined()
    expect(leerVersionDeGlobal(1)).toBeUndefined()
  })
})

describe('estaDesactualizada', () => {
  it('el formulario es viejo si la global guardada tiene otra versión', () => {
    expect(estaDesactualizada('2026-11-28T10:00:00.000Z', '2026-11-28T10:00:00.000Z')).toBe(false)
    expect(estaDesactualizada(null, null)).toBe(false)
    expect(estaDesactualizada('2026-11-28T11:00:00.000Z', '2026-11-28T10:00:00.000Z')).toBe(true)
    expect(estaDesactualizada('2026-11-28T11:00:00.000Z', null)).toBe(true)
  })
})
