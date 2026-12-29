import { describe, expect, it } from 'vitest'

import { cifrasDelSitio } from './cifras'

const TODAS = {
  planes: 4,
  areas: 9,
  sedesActivas: 2,
  clientesActivos: 11,
  entradasDelBlog: 5,
}

describe('cifrasDelSitio', () => {
  it('lista lo que publica el sitio, con su ícono, en el orden de la maqueta', () => {
    expect(
      cifrasDelSitio(TODAS).map(({ etiqueta, cantidad, icono }) => [etiqueta, cantidad, icono]),
    ).toEqual([
      ['Planes', 4, 'capas'],
      ['Áreas de servicio', 9, 'maletin'],
      ['Sedes activas', 2, 'pin'],
      ['Clientes en el inicio', 11, 'edificio'],
      ['Entradas del blog', 5, 'periodico'],
    ])
  })

  it('no cuenta la guía de clientes: vive en el portal de clientes de SigeMype', () => {
    const claves = cifrasDelSitio(TODAS).map((c) => c.clave)
    expect(claves).not.toContain('avisos')
    expect(claves).not.toContain('vencimientos')
  })

  it('omite la cifra que la cuenta no puede leer', () => {
    const cifras = cifrasDelSitio({ ...TODAS, planes: null, sedesActivas: null })
    expect(cifras.map((c) => c.clave)).toEqual(['areas', 'clientes', 'blog'])
  })

  it('«Entradas del blog» lleva al blog del panel, también con cero', () => {
    const blog = cifrasDelSitio({ ...TODAS, entradasDelBlog: 0 }).find((c) => c.clave === 'blog')
    expect(blog).toMatchObject({ cantidad: 0, href: '/admin/publicaciones' })
  })

  it('«Planes» y «Sedes activas» llevan a su sección del panel', () => {
    expect(cifrasDelSitio(TODAS)[0]?.href).toBe('/admin/planes')
    expect(cifrasDelSitio(TODAS)[2]?.href).toBe('/admin/sedes')
  })

  it('«Áreas de servicio» y «Clientes en el inicio» llevan a su sección del panel', () => {
    expect(cifrasDelSitio(TODAS)[1]?.href).toBe('/admin/areas')
    expect(cifrasDelSitio(TODAS)[3]?.href).toBe('/admin/clientes')
  })

  it('ninguna cifra lleva a la interfaz de Payload (/motor)', () => {
    expect(cifrasDelSitio(TODAS).filter((c) => c.href.startsWith('/motor'))).toEqual([])
  })
})
