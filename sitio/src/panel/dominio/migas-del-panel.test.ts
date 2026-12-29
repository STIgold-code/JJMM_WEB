import { describe, expect, it } from 'vitest'

import { migasDeRuta } from './migas-del-panel'
import { RUTA_DEL_INICIO } from './rutas-del-panel'

describe('migasDeRuta', () => {
  it('el inicio del panel es «Inicio»', () => {
    expect(migasDeRuta(RUTA_DEL_INICIO)).toEqual([{ texto: 'Inicio', ruta: null }])
  })

  it('una sección cuelga del inicio, que lleva enlace', () => {
    expect(migasDeRuta('/admin/mensajes')).toEqual([
      { texto: 'Inicio', ruta: RUTA_DEL_INICIO },
      { texto: 'Mensajes de contacto', ruta: null },
    ])
    expect(migasDeRuta('/admin/imagenes')).toEqual([
      { texto: 'Inicio', ruta: RUTA_DEL_INICIO },
      { texto: 'Imágenes', ruta: null },
    ])
    expect(migasDeRuta('/admin/clientes')).toEqual([
      { texto: 'Inicio', ruta: RUTA_DEL_INICIO },
      { texto: 'Clientes', ruta: null },
    ])
  })

  it('la edición de un plan cuelga de «Planes», que lleva enlace', () => {
    expect(migasDeRuta('/admin/planes/7')).toEqual([
      { texto: 'Inicio', ruta: RUTA_DEL_INICIO },
      { texto: 'Planes', ruta: '/admin/planes' },
      { texto: 'Editar plan', ruta: null },
    ])
  })

  it('«Filas de la tabla» cuelga de «Planes», como en la maqueta', () => {
    expect(migasDeRuta('/admin/planes/filas')).toEqual([
      { texto: 'Inicio', ruta: RUTA_DEL_INICIO },
      { texto: 'Planes', ruta: '/admin/planes' },
      { texto: 'Filas de la tabla', ruta: null },
    ])
  })

  it('las áreas y la edición de un área', () => {
    expect(migasDeRuta('/admin/areas')).toEqual([
      { texto: 'Inicio', ruta: RUTA_DEL_INICIO },
      { texto: 'Áreas de servicio', ruta: null },
    ])
    expect(migasDeRuta('/admin/areas/3')).toEqual([
      { texto: 'Inicio', ruta: RUTA_DEL_INICIO },
      { texto: 'Áreas de servicio', ruta: '/admin/areas' },
      { texto: 'Editar área', ruta: null },
    ])
  })

  it('la edición y la creación de una sede cuelgan de «Sedes»', () => {
    const seccion = [
      { texto: 'Inicio', ruta: RUTA_DEL_INICIO },
      { texto: 'Sedes', ruta: '/admin/sedes' },
    ]
    expect(migasDeRuta('/admin/sedes/2')).toEqual([
      ...seccion,
      { texto: 'Editar sede', ruta: null },
    ])
    expect(migasDeRuta('/admin/sedes/nueva')).toEqual([
      ...seccion,
      { texto: 'Nueva sede', ruta: null },
    ])
  })

  it('«Usuarios» cuelga del inicio y «Mi cuenta», que no está en el menú, también', () => {
    expect(migasDeRuta('/admin/usuarios')).toEqual([
      { texto: 'Inicio', ruta: RUTA_DEL_INICIO },
      { texto: 'Usuarios', ruta: null },
    ])
    expect(migasDeRuta('/admin/cuenta')).toEqual([
      { texto: 'Inicio', ruta: RUTA_DEL_INICIO },
      { texto: 'Mi cuenta', ruta: null },
    ])
  })

  it('«Datos del estudio» y «Menú del sitio» cuelgan del inicio', () => {
    expect(migasDeRuta('/admin/datos-del-estudio')).toEqual([
      { texto: 'Inicio', ruta: RUTA_DEL_INICIO },
      { texto: 'Datos del estudio', ruta: null },
    ])
    expect(migasDeRuta('/admin/menu-del-sitio')).toEqual([
      { texto: 'Inicio', ruta: RUTA_DEL_INICIO },
      { texto: 'Menú del sitio', ruta: null },
    ])
  })

  it('la edición, la nueva y «Categorías y etiquetas» cuelgan de «Blog»', () => {
    const seccion = [
      { texto: 'Inicio', ruta: RUTA_DEL_INICIO },
      { texto: 'Blog', ruta: '/admin/publicaciones' },
    ]
    expect(migasDeRuta('/admin/publicaciones')).toEqual([
      { texto: 'Inicio', ruta: RUTA_DEL_INICIO },
      { texto: 'Blog', ruta: null },
    ])
    expect(migasDeRuta('/admin/publicaciones/5')).toEqual([
      ...seccion,
      { texto: 'Editar publicación', ruta: null },
    ])
    expect(migasDeRuta('/admin/publicaciones/nueva')).toEqual([
      ...seccion,
      { texto: 'Nueva publicación', ruta: null },
    ])
    expect(migasDeRuta('/admin/publicaciones/categorias-y-etiquetas')).toEqual([
      ...seccion,
      { texto: 'Categorías y etiquetas', ruta: null },
    ])
  })

  it('«Buscador de códigos» cuelga del inicio', () => {
    expect(migasDeRuta('/admin/codigo-de-producto')).toEqual([
      { texto: 'Inicio', ruta: RUTA_DEL_INICIO },
      { texto: 'Buscador de códigos', ruta: null },
    ])
  })

  it('una ruta que no es del menú se queda en «Inicio»', () => {
    expect(migasDeRuta('/admin/planesx')).toEqual([{ texto: 'Inicio', ruta: null }])
  })

  it('la guía de clientes ya no es una sección del panel: vive en el portal de clientes', () => {
    expect(migasDeRuta('/admin/guia')).toEqual([{ texto: 'Inicio', ruta: null }])
  })
})
