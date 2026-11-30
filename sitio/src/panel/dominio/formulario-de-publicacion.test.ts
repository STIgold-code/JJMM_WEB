import { describe, expect, it } from 'vitest'

import {
  avisoDeCambioDeSlug,
  conSlugManual,
  conTitulo,
  type FormularioDePublicacion,
  hayCambiosEnLaPublicacion,
  vistaDeGoogleDeLaPublicacion,
} from './formulario-de-publicacion'

const FORMULARIO: FormularioDePublicacion = {
  titulo: '',
  slug: '',
  slugManual: false,
  extracto: 'Qué revisar antes de cada vencimiento.',
  imagen: null,
  categoria: 1,
  etiquetas: [],
  fecha: '2026-11-28T09:00',
  seoTitulo: '',
  seoDescripcion: '',
  contenido: { root: { children: [] } },
}

describe('dirección de la publicación', () => {
  it('sale del título con la regla de los slugs del sitio', () => {
    const conDireccion = conTitulo(FORMULARIO, 'Cronograma de obligaciones: ¡diciembre!')
    expect(conDireccion.slug).toBe('cronograma-de-obligaciones-diciembre')
  })

  it('cambiada a mano, ya no sigue al título', () => {
    const manual = conSlugManual(conTitulo(FORMULARIO, 'Uno'), 'mi-direccion')
    expect(conTitulo(manual, 'Otro título')).toMatchObject({
      titulo: 'Otro título',
      slug: 'mi-direccion',
    })
  })

  it('avisa solo al cambiar la dirección de una publicación que ya está en el blog', () => {
    expect(avisoDeCambioDeSlug(false, 'cierre', 'cierre-2')).toBeNull()
    expect(avisoDeCambioDeSlug(true, null, 'cierre')).toBeNull()
    expect(avisoDeCambioDeSlug(true, 'cierre', 'cierre')).toBeNull()
    expect(avisoDeCambioDeSlug(true, 'cierre', 'cierre-2')).toMatch(
      /\/blog\/cierre deja de funcionar/,
    )
  })
})

describe('hayCambiosEnLaPublicacion', () => {
  it('ignora espacios a los lados y compara la imagen por su id', () => {
    const imagen = {
      id: 4,
      url: '/api/medios/file/a.png',
      alt: 'a',
      nombre: 'a',
      ancho: 1,
      alto: 1,
    }
    const original = { ...FORMULARIO, imagen }
    expect(
      hayCambiosEnLaPublicacion(original, {
        ...original,
        extracto: ' Qué revisar antes de cada vencimiento. ',
      }),
    ).toBe(false)
    expect(
      hayCambiosEnLaPublicacion(original, { ...original, imagen: { ...imagen, alt: 'b' } }),
    ).toBe(false)
    expect(hayCambiosEnLaPublicacion(original, { ...original, imagen: null })).toBe(true)
    expect(hayCambiosEnLaPublicacion(original, { ...original, etiquetas: [3] })).toBe(true)
    expect(
      hayCambiosEnLaPublicacion(original, { ...original, contenido: { root: { children: [1] } } }),
    ).toBe(true)
  })
})

describe('vistaDeGoogleDeLaPublicacion', () => {
  it('usa el título y el extracto si el SEO está vacío, como el sitio', () => {
    const vista = vistaDeGoogleDeLaPublicacion(
      { ...FORMULARIO, titulo: 'Cierre del mes', slug: 'cierre-del-mes' },
      'Estudio Contable JJMM',
    )
    expect(vista).toEqual({
      ruta: '/blog/cierre-del-mes',
      titulo: 'Cierre del mes | Estudio Contable JJMM',
      descripcion: 'Qué revisar antes de cada vencimiento.',
    })
  })

  it('prefiere el SEO propio', () => {
    const vista = vistaDeGoogleDeLaPublicacion(
      { ...FORMULARIO, titulo: 'X', seoTitulo: 'Para Google', seoDescripcion: 'Resumen propio' },
      '',
    )
    expect(vista.titulo).toBe('Para Google')
    expect(vista.descripcion).toBe('Resumen propio')
  })
})
