import { describe, expect, it } from 'vitest'

import { cantidadPorCompletar, faltantesDelSitio, porcentaje } from './faltantes'

describe('porcentaje', () => {
  it('redondea a un decimal y nunca pasa de 100', () => {
    expect(porcentaje(11, 14)).toBe(78.6)
    expect(porcentaje(3, 1)).toBe(100)
    expect(porcentaje(0, 0)).toBe(0)
  })
})

describe('faltantesDelSitio', () => {
  const COMPLETO = {
    sedes: { activas: 2, conCelular: 2 },
    publicadas: 3,
    introduccionDelBlog: true,
  }

  it('lista las sedes, la primera publicación y la introducción del blog, sin el cronograma', () => {
    expect(faltantesDelSitio(COMPLETO).map((f) => f.clave)).toEqual([
      'sedes',
      'publicaciones',
      'introduccion-del-blog',
    ])
  })

  it('pide escribir la introducción del blog hasta que la página del blog la tenga', () => {
    const sinEscribir = faltantesDelSitio({ ...COMPLETO, introduccionDelBlog: false })[2]
    expect(sinEscribir).toMatchObject({
      clave: 'introduccion-del-blog',
      texto: 'Escribir la introducción del blog',
      actual: 0,
      total: 1,
      etiqueta: 'Sin escribir',
      completo: false,
      href: '/admin/publicaciones',
    })
    expect(faltantesDelSitio(COMPLETO)[2]).toMatchObject({ etiqueta: 'Escrita', completo: true })
  })

  it('cuenta las sedes activas con al menos un celular', () => {
    const sedes = faltantesDelSitio({ ...COMPLETO, sedes: { activas: 2, conCelular: 1 } })[0]
    expect(sedes).toMatchObject({ actual: 1, total: 2, etiqueta: '1 de 2 sedes', completo: false })
  })

  it('las sedes llevan a su sección del panel', () => {
    expect(faltantesDelSitio(COMPLETO)[0]?.href).toBe('/admin/sedes')
    expect(faltantesDelSitio(COMPLETO)[1]?.href).toBe('/admin/publicaciones')
  })

  it('pide la primera publicación del blog hasta que haya una publicada', () => {
    const sinPublicar = faltantesDelSitio({ ...COMPLETO, publicadas: 0 })[1]
    const conTres = faltantesDelSitio(COMPLETO)[1]
    expect(sinPublicar).toMatchObject({ actual: 0, total: 1, etiqueta: '0 publicadas' })
    expect(conTres).toMatchObject({ actual: 1, total: 1, etiqueta: '3 publicadas', completo: true })
  })

  it('omite lo que la cuenta no puede leer y las sedes cuando no hay ninguna activa', () => {
    const faltantes = faltantesDelSitio({
      sedes: { activas: 0, conCelular: 0 },
      publicadas: 1,
      introduccionDelBlog: null,
    })
    expect(faltantes.map((f) => f.clave)).toEqual(['publicaciones'])
  })

  it('cuenta como «por completar» solo lo que no está completo', () => {
    expect(cantidadPorCompletar(faltantesDelSitio(COMPLETO))).toBe(0)
    expect(
      cantidadPorCompletar(
        faltantesDelSitio({ ...COMPLETO, sedes: { activas: 2, conCelular: 1 }, publicadas: 0 }),
      ),
    ).toBe(2)
  })
})
