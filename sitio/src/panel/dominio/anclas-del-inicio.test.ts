import { describe, expect, it } from 'vitest'

import { anclasDelInicio } from './anclas-del-inicio'

describe('anclasDelInicio', () => {
  it('lista las secciones del inicio que tienen ancla, en su orden y con su título', () => {
    expect(
      anclasDelInicio([
        { ancla: null, titulo: null },
        { ancla: 'quienes-somos', titulo: 'Quiénes somos' },
        { ancla: 'planes', titulo: 'Nuestros planes' },
      ]),
    ).toEqual([
      { ancla: 'quienes-somos', titulo: 'Quiénes somos' },
      { ancla: 'planes', titulo: 'Nuestros planes' },
    ])
  })

  it('deja fuera las anclas vacías o mal escritas y las repetidas (la primera gana)', () => {
    expect(
      anclasDelInicio([
        { ancla: '  ', titulo: 'Sin ancla' },
        { ancla: 'Con Mayúsculas', titulo: 'Mal escrita' },
        { ancla: ' contacto ', titulo: 'Contáctanos' },
        { ancla: 'contacto', titulo: 'Otra con la misma ancla' },
      ]),
    ).toEqual([{ ancla: 'contacto', titulo: 'Contáctanos' }])
  })

  it('una sección sin título se nombra por su ancla', () => {
    expect(anclasDelInicio([{ ancla: 'servicios', titulo: ' ' }])).toEqual([
      { ancla: 'servicios', titulo: '#servicios' },
    ])
  })
})
