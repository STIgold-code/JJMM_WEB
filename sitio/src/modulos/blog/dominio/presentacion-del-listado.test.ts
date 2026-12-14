import { describe, expect, it } from 'vitest'

import {
  accionesDelBlogVacio,
  clasificacionDeLaTarjeta,
  MARCA_SIN_IMAGEN,
} from './presentacion-del-listado'
import type { Etiqueta } from './publicacion'

const SUNAT: Etiqueta = { nombre: 'SUNAT', slug: 'sunat', color: 'rojo' }
const MYPES: Etiqueta = { nombre: 'Mypes', slug: 'mypes', color: 'amarillo' }
const PUBLICACION = {
  categoria: { nombre: 'Tributación', slug: 'tributacion' },
  etiquetas: [SUNAT, MYPES],
}

describe('clasificacionDeLaTarjeta', () => {
  it('en /blog muestra la categoría y todas las etiquetas', () => {
    expect(clasificacionDeLaTarjeta(PUBLICACION, { tipo: 'todas' })).toEqual(PUBLICACION)
  })

  it('en una categoría no repite la categoría, que es el título de la página', () => {
    expect(
      clasificacionDeLaTarjeta(PUBLICACION, { tipo: 'categoria', slug: 'tributacion' }),
    ).toEqual({ categoria: null, etiquetas: [SUNAT, MYPES] })
  })

  it('en una etiqueta no repite esa etiqueta y deja las demás y la categoría', () => {
    expect(clasificacionDeLaTarjeta(PUBLICACION, { tipo: 'etiqueta', slug: 'sunat' })).toEqual({
      categoria: PUBLICACION.categoria,
      etiquetas: [MYPES],
    })
  })
})

describe('accionesDelBlogVacio', () => {
  it('ofrece escribir por WhatsApp y ver la guía de clientes', () => {
    expect(accionesDelBlogVacio('https://wa.me/51951965242?text=Hola')).toEqual([
      {
        clave: 'whatsapp',
        texto: 'Escríbenos por WhatsApp',
        href: 'https://wa.me/51951965242?text=Hola',
      },
      { clave: 'guia', texto: 'Ver la guía de clientes', href: '/guia' },
    ])
  })

  it('sin número de WhatsApp solo queda la guía', () => {
    expect(accionesDelBlogVacio(null).map(({ clave }) => clave)).toEqual(['guia'])
  })
})

describe('MARCA_SIN_IMAGEN', () => {
  it('es la marca del estudio que ya sirve el sitio, con su tamaño real', () => {
    expect(MARCA_SIN_IMAGEN).toEqual({ src: '/panel/marca-jjmm.png', ancho: 217, alto: 84 })
  })
})
