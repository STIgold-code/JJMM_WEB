import { describe, expect, it } from 'vitest'

import { migasDeDatos, migasVisibles } from './migas-del-buscador'

describe('migasVisibles', () => {
  it('en el buscador: Blog › Código de producto SUNAT, la última sin enlace', () => {
    expect(migasVisibles('Blog contable', false)).toEqual([
      { nombre: 'Blog contable', ruta: '/blog' },
      { nombre: 'Código de producto SUNAT', ruta: null },
    ])
  })

  it('en un nivel, el buscador lleva enlace; sin título del blog se usa «Blog»', () => {
    expect(migasVisibles('  ', true)).toEqual([
      { nombre: 'Blog', ruta: '/blog' },
      { nombre: 'Código de producto SUNAT', ruta: '/blog/herramientas/codigo-de-producto-sunat' },
    ])
  })
})

describe('migasDeDatos', () => {
  it('Inicio › Blog › buscador › cada nivel de la ruta', () => {
    const ruta = [
      { clave: '50', nombre: 'Alimentos, bebidas y tabaco' },
      { clave: '5020', nombre: 'Bebidas' },
    ]

    expect(migasDeDatos('JJMM', 'Blog', ruta)).toEqual([
      { nombre: 'JJMM', ruta: '/' },
      { nombre: 'Blog', ruta: '/blog' },
      { nombre: 'Código de producto SUNAT', ruta: '/blog/herramientas/codigo-de-producto-sunat' },
      {
        nombre: '50 · Alimentos, bebidas y tabaco',
        ruta: '/blog/herramientas/codigo-de-producto-sunat/50',
      },
      { nombre: '5020 · Bebidas', ruta: '/blog/herramientas/codigo-de-producto-sunat/5020' },
    ])
  })
})
