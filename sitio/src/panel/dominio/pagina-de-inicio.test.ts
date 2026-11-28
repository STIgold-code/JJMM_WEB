import { describe, expect, it } from 'vitest'

import { esRutaActual } from './menu-del-panel'
import { migasDeRuta } from './migas-del-panel'
import {
  RUTA_DE_LA_PAGINA_DE_INICIO,
  rutaDelCarrusel,
  resumenDeSeccion,
  type SeccionLeida,
} from './pagina-de-inicio'
import { RUTA_DEL_INICIO } from './rutas-del-panel'
import { rutaDeLaSeccion } from './seccion-del-inicio'

const leida = (cambios: Partial<SeccionLeida>): SeccionLeida => ({
  id: 'a1',
  tipo: 'carrusel-de-portadas',
  titulo: null,
  portadas: null,
  segundos: null,
  cifras: null,
  ...cambios,
})

describe('resumenDeSeccion', () => {
  it('el carrusel se edita aquí y dice cuántas portadas tiene y cuánto dura cada una', () => {
    expect(resumenDeSeccion(leida({ portadas: 4, segundos: 9 }))).toEqual({
      clave: 'a1',
      id: 'a1',
      nombre: 'Carrusel de portadas',
      detalle: '4 portadas, 9 segundos cada una',
      icono: 'diseno',
      editar: rutaDelCarrusel('a1'),
      irA: null,
    })
    expect(resumenDeSeccion(leida({ portadas: 1, segundos: 1 })).detalle).toBe(
      '1 portada, 1 segundo cada una',
    )
  })

  it('las demás secciones usan su título, abren su editor y enlazan a su lista', () => {
    const planes = resumenDeSeccion(leida({ id: 'p1', tipo: 'planes', titulo: 'Nuestros planes' }))
    expect(planes).toMatchObject({
      nombre: 'Nuestros planes',
      editar: rutaDeLaSeccion('p1'),
      irA: { texto: 'Ir a Planes', ruta: '/panel/planes' },
    })
    expect(rutaDeLaSeccion('p1')).toBe('/panel/pagina-de-inicio/seccion?seccion=p1')
    expect(resumenDeSeccion(leida({ tipo: 'quienes-somos', titulo: '', cifras: 4 }))).toMatchObject(
      {
        nombre: 'Quiénes somos',
        detalle: 'Presentación del estudio y 4 cifras',
      },
    )
  })

  it('«Nuestros servicios», «¿Por qué elegirnos?» y «Nuestros clientes» enlazan a su pantalla', () => {
    const irA = (tipo: string) => resumenDeSeccion(leida({ tipo })).irA
    expect(irA('servicios')).toEqual({ texto: 'Ir a Áreas', ruta: '/panel/areas' })
    expect(irA('por-que-elegirnos')).toEqual({
      texto: 'Ir a Valores',
      ruta: '/panel/pagina-de-inicio/valores',
    })
    expect(irA('clientes')).toEqual({ texto: 'Ir a Clientes', ruta: '/panel/clientes' })
    expect(resumenDeSeccion(leida({ tipo: 'servicios' })).editar).toBe(rutaDeLaSeccion('a1'))
    expect(resumenDeSeccion(leida({ tipo: 'servicios', id: null })).editar).toBeNull()
  })

  it('un tipo que el panel no conoce se muestra como tal y no se edita', () => {
    expect(resumenDeSeccion(leida({ tipo: 'bloque-del-futuro' }))).toMatchObject({
      nombre: 'Sección sin nombre',
      editar: null,
    })
  })

  it('un carrusel sin id no se puede abrir', () => {
    expect(resumenDeSeccion(leida({ id: null }), 3)).toMatchObject({
      clave: 'posicion-3',
      editar: null,
    })
  })
})

describe('rutas', () => {
  it('el carrusel cuelga de «Página de inicio», que queda marcada en el menú', () => {
    expect(migasDeRuta('/panel/pagina-de-inicio')).toEqual([
      { texto: 'Inicio', ruta: RUTA_DEL_INICIO },
      { texto: 'Página de inicio', ruta: null },
    ])
    expect(migasDeRuta('/panel/pagina-de-inicio/portadas')).toEqual([
      { texto: 'Inicio', ruta: RUTA_DEL_INICIO },
      { texto: 'Página de inicio', ruta: '/panel/pagina-de-inicio' },
      { texto: 'Carrusel de portadas', ruta: null },
    ])
    expect(esRutaActual('/panel/pagina-de-inicio', '/panel/pagina-de-inicio/portadas')).toBe(true)
  })

  it('«Valores» cuelga de «Página de inicio», como en la maqueta, sin entrada propia en el menú', () => {
    expect(migasDeRuta('/panel/pagina-de-inicio/valores')).toEqual([
      { texto: 'Inicio', ruta: RUTA_DEL_INICIO },
      { texto: 'Página de inicio', ruta: '/panel/pagina-de-inicio' },
      { texto: 'Valores', ruta: null },
    ])
    expect(esRutaActual('/panel/pagina-de-inicio', '/panel/pagina-de-inicio/valores')).toBe(true)
  })

  it('el editor de una sección cuelga de «Página de inicio»', () => {
    expect(migasDeRuta('/panel/pagina-de-inicio/seccion')).toEqual([
      { texto: 'Inicio', ruta: RUTA_DEL_INICIO },
      { texto: 'Página de inicio', ruta: '/panel/pagina-de-inicio' },
      { texto: 'Sección del inicio', ruta: null },
    ])
  })

  it('el carrusel se abre con el id de su sección', () => {
    expect(RUTA_DE_LA_PAGINA_DE_INICIO).toBe('/panel/pagina-de-inicio')
    expect(rutaDelCarrusel('6745 a')).toBe('/panel/pagina-de-inicio/portadas?seccion=6745%20a')
  })
})
