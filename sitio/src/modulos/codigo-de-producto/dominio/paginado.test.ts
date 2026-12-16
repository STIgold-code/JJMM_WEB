import { describe, expect, it } from 'vitest'

import { leerParametrosDelBuscador, PASO, siguientePagina, TOPE } from './paginado'

describe('leerParametrosDelBuscador', () => {
  it('toma la consulta sin espacios sobrantes y 25 resultados por defecto', () => {
    expect(leerParametrosDelBuscador({ q: '  agua mineral ' })).toEqual({
      consulta: 'agua mineral',
      cantidad: PASO,
    })
    expect(leerParametrosDelBuscador({})).toEqual({ consulta: '', cantidad: 25 })
  })

  it('acepta cantidades de 25 en 25 hasta el tope', () => {
    expect(leerParametrosDelBuscador({ cantidad: '50' }).cantidad).toBe(50)
    expect(leerParametrosDelBuscador({ cantidad: '60' }).cantidad).toBe(75)
    expect(leerParametrosDelBuscador({ cantidad: '99999' }).cantidad).toBe(TOPE)
  })

  it('ignora una cantidad inválida y toma el primer valor si se repite', () => {
    expect(leerParametrosDelBuscador({ cantidad: 'muchos' }).cantidad).toBe(25)
    expect(leerParametrosDelBuscador({ cantidad: '-50' }).cantidad).toBe(25)
    expect(leerParametrosDelBuscador({ q: ['agua', 'hielo'] }).consulta).toBe('agua')
  })

  it('corta una consulta demasiado larga', () => {
    expect(leerParametrosDelBuscador({ q: 'a'.repeat(500) }).consulta).toHaveLength(100)
  })
})

describe('siguientePagina', () => {
  it('ofrece 25 más, o los que falten, mientras queden', () => {
    expect(siguientePagina(25, 120)).toEqual({ cantidad: 50, faltan: 25, primera: 26 })
    expect(siguientePagina(100, 110)).toEqual({ cantidad: 125, faltan: 10, primera: 101 })
  })

  it('no ofrece más cuando ya se ve todo o se llegó al tope', () => {
    expect(siguientePagina(25, 25)).toBeNull()
    expect(siguientePagina(25, 10)).toBeNull()
    expect(siguientePagina(TOPE, 49022)).toBeNull()
  })
})
