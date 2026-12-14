import { describe, expect, it } from 'vitest'

import { ERROR_DE_FORMULARIO } from './formularios'
import {
  hayCambiosEnLosTextos,
  PAGINAS,
  type TextosDePaginaGuardados,
  vistaDeGoogle,
  vistaDelBlog,
} from './textos-de-pagina'
import { validarTextosDePagina } from './validacion-de-textos-de-pagina'

const VERSION = '2026-11-27T10:00:00.000Z'
const BLOG = {
  pagina: 'blog',
  actualizadoEn: VERSION,
  titulo: ' Blog ',
  introduccion: '',
  textoSinPublicaciones: 'Todavía no hay publicaciones.',
  seoTitulo: '',
  seoDescripcion: 'Novedades tributarias.',
}

describe('validarTextosDePagina', () => {
  it('lee solo los campos de esa página y deja vacíos los opcionales como null', () => {
    expect(validarTextosDePagina({ ...BLOG, tituloDeAvisos: 'x', rol: 'administrador' })).toEqual({
      valido: true,
      datos: {
        pagina: 'blog',
        actualizadoEn: VERSION,
        textos: {
          titulo: 'Blog',
          introduccion: null,
          textoSinPublicaciones: 'Todavía no hay publicaciones.',
        },
        seo: { titulo: null, descripcion: 'Novedades tributarias.' },
      },
    })
  })

  it('exige los obligatorios de la global y el tope de 160 de la descripción para Google', () => {
    expect(validarTextosDePagina({ ...BLOG, titulo: '', seoDescripcion: 'a'.repeat(161) })).toEqual(
      {
        valido: false,
        errores: {
          titulo: 'Escribe el título.',
          seoDescripcion: 'Es demasiado largo: usa hasta 160 caracteres.',
        },
      },
    )
  })

  it('la guía exige sus tres títulos y acepta una global que nunca se guardó', () => {
    const guia = {
      pagina: 'guia',
      actualizadoEn: null,
      titulo: 'Guía de clientes',
      introduccion: '',
      tituloDeAvisos: 'Avisos',
      tituloDeVencimientos: '',
      tituloDelCronograma: 'Cronograma',
      seoTitulo: '',
      seoDescripcion: '',
    }
    expect(validarTextosDePagina(guia)).toEqual({
      valido: false,
      errores: { tituloDeVencimientos: 'Escribe el título de los vencimientos.' },
    })
  })

  it.each([
    ['una página que no tiene textos', { ...BLOG, pagina: 'configuracion-del-sitio' }],
    ['una versión que no es una fecha', { ...BLOG, actualizadoEn: 'ayer' }],
    ['un campo que no es texto', { ...BLOG, titulo: 3 }],
    ['sin el SEO', { ...BLOG, seoTitulo: undefined }],
  ])('rechaza %s', (_, entrada) => {
    expect(validarTextosDePagina(entrada)).toEqual({
      valido: false,
      errores: { general: ERROR_DE_FORMULARIO },
    })
  })
})

const GUARDADOS: TextosDePaginaGuardados = {
  pagina: 'blog',
  formulario: {},
  actualizadoEn: VERSION,
  google: { nombreDelSitio: 'JJMM', descripcionDelSitio: 'Estudio contable en Lima.' },
  whatsapp: 'https://wa.me/51951965242?text=Hola',
}

describe('vistaDelBlog (reglas del sitio)', () => {
  it('la introducción va sobre la lista; el estado vacío lleva el texto, WhatsApp y la guía', () => {
    const vista = vistaDelBlog(
      { introduccion: ' Novedades \n', textoSinPublicaciones: ' Pronto. ' },
      GUARDADOS,
    )
    expect(vista).toEqual({
      introduccion: 'Novedades',
      textoVacio: 'Pronto.',
      acciones: [
        {
          clave: 'whatsapp',
          texto: 'Escríbenos por WhatsApp',
          href: 'https://wa.me/51951965242?text=Hola',
        },
        { clave: 'guia', texto: 'Ver la guía de clientes', href: '/guia' },
      ],
    })
  })

  it('sin introducción no hay nada sobre la lista y sin WhatsApp solo queda la guía', () => {
    const vista = vistaDelBlog({ introduccion: ' ' }, { ...GUARDADOS, whatsapp: null })
    expect(vista.introduccion).toBeNull()
    expect(vista.acciones.map(({ clave }) => clave)).toEqual(['guia'])
  })

  it('el estado vacío y la introducción del blog explican dónde aparecen', () => {
    const ayudas = Object.fromEntries(PAGINAS.blog.campos.map((c) => [c.nombre, c.ayuda]))
    expect(ayudas.introduccion).toBe(
      'Opcional. Aparece en /blog debajo del título, arriba de la lista de publicaciones.',
    )
    expect(ayudas.textoSinPublicaciones).toBe(
      'Aparece en /blog mientras no haya publicaciones publicadas, con los botones de WhatsApp y de la guía de clientes.',
    )
  })
})

describe('vistaDeGoogle (reglas del sitio)', () => {
  it('título propio o el de la página, con el nombre del sitio; descripción propia, introducción o la del sitio', () => {
    expect(vistaDeGoogle({ titulo: 'Blog', introduccion: '' }, GUARDADOS)).toEqual({
      ruta: '/blog',
      titulo: 'Blog | JJMM',
      descripcion: 'Estudio contable en Lima.',
    })
    expect(
      vistaDeGoogle(
        { titulo: 'Blog', introduccion: 'Novedades', seoTitulo: 'Noticias' },
        GUARDADOS,
      ),
    ).toMatchObject({ titulo: 'Noticias | JJMM', descripcion: 'Novedades' })
  })
})

describe('hayCambiosEnLosTextos', () => {
  it('los espacios a los lados no cuentan', () => {
    expect(hayCambiosEnLosTextos({ titulo: 'Blog' }, { titulo: ' Blog ' })).toBe(false)
    expect(hayCambiosEnLosTextos({ titulo: 'Blog' }, { titulo: 'Noticias' })).toBe(true)
  })
})
