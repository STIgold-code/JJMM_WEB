import { describe, expect, it } from 'vitest'

import {
  REDES_PARA_COMPARTIR,
  abreOtraPestana,
  destinoParaCompartir,
} from './destinos-para-compartir'

const publicacion = {
  titulo: '¿Qué es el IGV? Guía & ejemplos',
  url: 'https://jjmm.com.pe/blog/que-es-el-igv',
}
const url = encodeURIComponent(publicacion.url)
const titulo = encodeURIComponent(publicacion.titulo)

describe('destinoParaCompartir', () => {
  it('WhatsApp lleva el título y el enlace en un solo texto', () => {
    expect(destinoParaCompartir('whatsapp', publicacion)).toBe(
      `https://wa.me/?text=${encodeURIComponent(`${publicacion.titulo} ${publicacion.url}`)}`,
    )
  })

  it('Facebook y LinkedIn reciben solo el enlace: el resto lo leen de la página', () => {
    expect(destinoParaCompartir('facebook', publicacion)).toBe(
      `https://www.facebook.com/sharer/sharer.php?u=${url}`,
    )
    expect(destinoParaCompartir('linkedin', publicacion)).toBe(
      `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
    )
  })

  it('X recibe el título y el enlace por separado', () => {
    expect(destinoParaCompartir('x', publicacion)).toBe(
      `https://twitter.com/intent/tweet?text=${titulo}&url=${url}`,
    )
  })

  it('el correo lleva el título de asunto y el enlace en el cuerpo', () => {
    expect(destinoParaCompartir('correo', publicacion)).toBe(
      `mailto:?subject=${titulo}&body=${url}`,
    )
  })

  it('escapa lo que rompería la dirección: un & del enlace o del título no abre otro parámetro', () => {
    const conConsulta = { titulo: 'Renta & IGV', url: 'https://jjmm.com.pe/blog/a?x=1&y=2' }

    for (const red of REDES_PARA_COMPARTIR) {
      const destino = destinoParaCompartir(red, conConsulta)
      expect(destino).not.toContain(' ')
      expect(destino).not.toContain('&y=2')
      expect(destino).toContain('x%3D1%26y%3D2')
    }
  })
})

describe('abreOtraPestana', () => {
  it('todas las redes abren otra pestaña, salvo el correo', () => {
    expect(REDES_PARA_COMPARTIR.filter(abreOtraPestana)).toEqual([
      'whatsapp',
      'facebook',
      'x',
      'linkedin',
    ])
  })
})
