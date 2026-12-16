import { describe, expect, it } from 'vitest'

import { ERROR_DE_FORMULARIO } from './formularios'
import {
  filtrarEquivalencias,
  formularioDeEquivalencia,
  hayCambiosEnLaEquivalencia,
  palabraRepetida,
  validarEquivalencia,
} from './equivalencias'

const LISTA = [
  { id: 1, palabra: 'gaseosa', termino: 'refrescos' },
  { id: 2, palabra: 'celular', termino: 'teléfonos móviles' },
]

describe('validarEquivalencia', () => {
  it('limpia la palabra (minúsculas, sin espacios sobrantes) y el término', () => {
    expect(
      validarEquivalencia({ palabra: '  Agua  Mineral ', termino: ' Agua   mineral ' }),
    ).toEqual({ valido: true, datos: { palabra: 'agua mineral', termino: 'Agua mineral' } })
  })

  it('devuelve el error de cada campo con las reglas de la colección', () => {
    expect(validarEquivalencia({ palabra: '5020', termino: 'x' })).toEqual({
      valido: false,
      errores: {
        palabra: 'Escribe una palabra: lo que tiene solo números se busca como código.',
        termino: 'Usa al menos 2 caracteres.',
      },
    })
    expect(validarEquivalencia({ palabra: '', termino: '' })).toEqual({
      valido: false,
      errores: { palabra: 'Escribe la palabra.', termino: 'Escribe el término del catálogo.' },
    })
  })

  it('un formulario que no es un objeto con dos textos no se lee', () => {
    const ilegible = { valido: false, errores: { general: ERROR_DE_FORMULARIO } }
    expect(validarEquivalencia(null)).toEqual(ilegible)
    expect(validarEquivalencia({ palabra: 'gaseosa' })).toEqual(ilegible)
    expect(validarEquivalencia({ palabra: 3, termino: 'refrescos' })).toEqual(ilegible)
  })
})

describe('palabraRepetida', () => {
  it('otra equivalencia con la misma palabra, sin distinguir acentos ni mayúsculas, se repite', () => {
    expect(palabraRepetida(LISTA, 'Celulár', null)).toBe(true)
    expect(palabraRepetida(LISTA, 'laptop', null)).toBe(false)
  })

  it('la equivalencia que se edita no se repite consigo misma', () => {
    expect(palabraRepetida(LISTA, 'celular', 2)).toBe(false)
    expect(palabraRepetida(LISTA, 'celular', 1)).toBe(true)
  })
})

describe('filtrarEquivalencias', () => {
  it('busca en la palabra y en el término, sin tildes ni mayúsculas', () => {
    expect(filtrarEquivalencias(LISTA, 'MOVILES').map((e) => e.id)).toEqual([2])
    expect(filtrarEquivalencias(LISTA, 'gas').map((e) => e.id)).toEqual([1])
    expect(filtrarEquivalencias(LISTA, '  ')).toHaveLength(2)
  })
})

describe('formulario del panel lateral', () => {
  it('una nueva empieza vacía y una existente con lo guardado', () => {
    expect(formularioDeEquivalencia(null)).toEqual({ palabra: '', termino: '' })
    expect(formularioDeEquivalencia(LISTA[0] ?? null)).toEqual({
      palabra: 'gaseosa',
      termino: 'refrescos',
    })
  })

  it('cambiar solo mayúsculas o espacios de la palabra no es un cambio: se guarda igual', () => {
    const original = { palabra: 'gaseosa', termino: 'refrescos' }
    expect(
      hayCambiosEnLaEquivalencia(original, { palabra: ' Gaseosa ', termino: 'refrescos' }),
    ).toBe(false)
    expect(hayCambiosEnLaEquivalencia(original, { palabra: 'gaseosa', termino: 'bebidas' })).toBe(
      true,
    )
  })
})
