import { describe, expect, it } from 'vitest'

import { leerCorreosConAccesoTecnico, puedeEntrarAlAdmin } from './acceso-tecnico'

const ADMINISTRADOR = { rol: 'administrador', email: 'gerencia@jjmm.pe' }
const EDITOR = { rol: 'editor', email: 'editor@jjmm.pe' }
const DESARROLLADOR = { rol: 'administrador', email: 'Dev@Ejemplo.pe' }

describe('leerCorreosConAccesoTecnico', () => {
  it('lee los correos separados por comas, sin espacios y en minúsculas', () => {
    expect(leerCorreosConAccesoTecnico(' Dev@Ejemplo.pe , otro@ejemplo.pe,')).toEqual(
      new Set(['dev@ejemplo.pe', 'otro@ejemplo.pe']),
    )
  })

  it.each([undefined, '', '   ', ' , ,'])('sin correos (%j) no hay lista', (valor) => {
    expect(leerCorreosConAccesoTecnico(valor)).toBeNull()
  })
})

describe('puedeEntrarAlAdmin', () => {
  it('sin lista entran los administradores y ningún editor', () => {
    expect(puedeEntrarAlAdmin(ADMINISTRADOR, null)).toBe(true)
    expect(puedeEntrarAlAdmin(EDITOR, null)).toBe(false)
  })

  it('con lista entran solo esos correos, sin distinguir mayúsculas', () => {
    const lista = leerCorreosConAccesoTecnico('dev@ejemplo.pe')
    expect(puedeEntrarAlAdmin(DESARROLLADOR, lista)).toBe(true)
    expect(puedeEntrarAlAdmin(ADMINISTRADOR, lista)).toBe(false)
    expect(puedeEntrarAlAdmin(EDITOR, lista)).toBe(false)
  })

  it('un editor de la lista también entra (la lista manda)', () => {
    expect(puedeEntrarAlAdmin(EDITOR, leerCorreosConAccesoTecnico('editor@jjmm.pe'))).toBe(true)
  })

  it('nadie entra sin sesión o sin un rol del equipo', () => {
    const lista = leerCorreosConAccesoTecnico('dev@ejemplo.pe')
    expect(puedeEntrarAlAdmin(null, null)).toBe(false)
    expect(puedeEntrarAlAdmin(undefined, lista)).toBe(false)
    expect(puedeEntrarAlAdmin({ rol: 'otro', email: 'dev@ejemplo.pe' }, lista)).toBe(false)
    expect(puedeEntrarAlAdmin({ rol: 'administrador', email: null }, lista)).toBe(false)
  })
})
