import { describe, expect, it } from 'vitest'

import { esRutaActual, iniciales, menuDelPanel, nombreDelRol } from './menu-del-panel'
import { RUTA_DEL_INICIO } from './rutas-del-panel'

const entradas = (grupos: ReturnType<typeof menuDelPanel>) => grupos.flatMap((g) => g.entradas)

describe('menuDelPanel', () => {
  it('agrupa las secciones por tarea, en el orden de la maqueta', () => {
    expect(menuDelPanel('administrador', { mensajesNuevos: 0 }).map((g) => g.titulo)).toEqual([
      'Atención diaria',
      'Lo que ofreces',
      'Sitio web',
      'Administración',
    ])
  })

  it('no ofrece la guía de clientes: vive en el portal de clientes de SigeMype', () => {
    const claves = entradas(menuDelPanel('administrador', { mensajesNuevos: 0 })).map(
      (e) => e.clave,
    )
    expect(claves).not.toContain('guia')
  })

  it('al editor no le muestra Usuarios, Datos del estudio ni Menú del sitio', () => {
    const textos = entradas(menuDelPanel('editor', { mensajesNuevos: 0 })).map((e) => e.texto)
    expect(textos).not.toContain('Usuarios')
    expect(textos).not.toContain('Datos del estudio')
    expect(textos).not.toContain('Menú del sitio')
    expect(textos).toContain('Mensajes de contacto')
  })

  const SECCIONES_DEL_EQUIPO = [
    expect.objectContaining({ clave: 'inicio', ruta: RUTA_DEL_INICIO }),
    expect.objectContaining({ clave: 'mensajes', ruta: '/admin/mensajes' }),
    expect.objectContaining({ clave: 'planes', ruta: '/admin/planes' }),
    expect.objectContaining({ clave: 'areas', ruta: '/admin/areas' }),
    expect.objectContaining({ clave: 'pagina-de-inicio', ruta: '/admin/pagina-de-inicio' }),
    expect.objectContaining({ clave: 'sedes', ruta: '/admin/sedes' }),
    expect.objectContaining({ clave: 'clientes', ruta: '/admin/clientes' }),
    expect.objectContaining({ clave: 'publicaciones', ruta: '/admin/publicaciones' }),
    expect.objectContaining({ clave: 'codigo-de-producto', ruta: '/admin/codigo-de-producto' }),
    expect.objectContaining({ clave: 'medios', ruta: '/admin/imagenes' }),
  ]

  it('el blog se llama «Blog» y está en «Sitio web», con lo que ve el público', () => {
    const sitioWeb = menuDelPanel('editor', { mensajesNuevos: 0 }).find(
      (g) => g.titulo === 'Sitio web',
    )
    expect(sitioWeb?.entradas.map((e) => e.texto)).toEqual([
      'Página de inicio',
      'Sedes',
      'Clientes',
      'Blog',
      'Buscador de códigos',
      'Imágenes',
    ])
  })

  it('«Buscador de códigos» va debajo de «Blog», para todo el equipo', () => {
    for (const rol of ['editor', 'administrador'] as const) {
      const buscador = entradas(menuDelPanel(rol, { mensajesNuevos: 0 })).find(
        (e) => e.clave === 'codigo-de-producto',
      )
      expect(buscador).toMatchObject({
        texto: 'Buscador de códigos',
        icono: 'codigo-de-barras',
        ruta: '/admin/codigo-de-producto',
      })
    }
  })

  it('para el editor tienen ruta todas sus secciones, publicaciones incluidas', () => {
    const todas = entradas(menuDelPanel('editor', { mensajesNuevos: 0 }))
    expect(todas.filter((e) => e.ruta !== null)).toEqual(SECCIONES_DEL_EQUIPO)
    expect(todas.filter((e) => e.ruta === null)).toEqual([])
  })

  it('para el administrador, además, Usuarios, Datos del estudio y Menú del sitio tienen ruta', () => {
    const todas = entradas(menuDelPanel('administrador', { mensajesNuevos: 0 }))
    expect(todas.filter((e) => e.ruta !== null)).toEqual([
      ...SECCIONES_DEL_EQUIPO,
      expect.objectContaining({ clave: 'usuarios', ruta: '/admin/usuarios' }),
      expect.objectContaining({ clave: 'configuracion', ruta: '/admin/datos-del-estudio' }),
      expect.objectContaining({ clave: 'navegacion', ruta: '/admin/menu-del-sitio' }),
    ])
    expect(todas.filter((e) => e.ruta === null)).toEqual([])
  })

  it('«Valores» no tiene entrada propia: se llega desde «Página de inicio»', () => {
    const textos = entradas(menuDelPanel('administrador', { mensajesNuevos: 0 })).map(
      (e) => e.texto,
    )
    expect(textos).not.toContain('Valores')
  })

  it('pone el contador de mensajes nuevos en «Mensajes de contacto»', () => {
    const mensajes = entradas(menuDelPanel('editor', { mensajesNuevos: 3 })).find(
      (e) => e.clave === 'mensajes',
    )
    expect(mensajes?.contador).toBe(3)
  })

  it('sin permiso para contar, el contador queda en cero y no se inventa', () => {
    const mensajes = entradas(menuDelPanel('editor', { mensajesNuevos: null })).find(
      (e) => e.clave === 'mensajes',
    )
    expect(mensajes?.contador).toBe(0)
  })
})

describe('esRutaActual', () => {
  it('marca la sección también en sus páginas internas, salvo el inicio', () => {
    expect(esRutaActual('/admin/planes', '/admin/planes')).toBe(true)
    expect(esRutaActual('/admin/planes', '/admin/planes/7')).toBe(true)
    expect(esRutaActual('/admin/planes', '/admin/planes/filas')).toBe(true)
    expect(esRutaActual('/admin/areas', '/admin/areas/3')).toBe(true)
    expect(esRutaActual('/admin/planes', '/admin/planesx')).toBe(false)
    expect(esRutaActual(RUTA_DEL_INICIO, '/admin/planes')).toBe(false)
    expect(esRutaActual(RUTA_DEL_INICIO, RUTA_DEL_INICIO)).toBe(true)
  })
})

describe('nombreDelRol', () => {
  it('nombra cada rol en español', () => {
    expect(nombreDelRol('administrador')).toBe('Administrador')
    expect(nombreDelRol('editor')).toBe('Editor')
  })
})

describe('iniciales', () => {
  it('toma la inicial de las dos primeras palabras del nombre', () => {
    expect(iniciales('carmen quispe rojas', 'c@x.pe')).toBe('CQ')
  })

  it('sin nombre usa la primera letra del correo', () => {
    expect(iniciales(null, 'estudio@jjmm.pe')).toBe('E')
    expect(iniciales('  ', 'estudio@jjmm.pe')).toBe('E')
  })
})
