import { describe, expect, it } from 'vitest'

import { imagenDeTarjeta } from './imagen-de-tarjeta'

describe('imagenDeTarjeta', () => {
  it('pide la imagen de la biblioteca a 1200 px de ancho, con el alto en proporción', () => {
    const imagen = { url: '/api/medios/file/FT%20UIT.jpg', alt: 'UIT', ancho: 1344, alto: 756 }

    expect(imagenDeTarjeta(imagen)).toEqual({
      url: '/_next/image?url=%2Fapi%2Fmedios%2Ffile%2FFT%2520UIT.jpg&w=1200&q=75',
      width: 1200,
      height: 675,
      alt: 'UIT',
    })
  })

  it('una imagen más angosta declara su propio ancho: el optimizador no la agranda', () => {
    const imagen = { url: '/api/medios/file/chica.png', alt: '', ancho: 800, alto: 400 }

    expect(imagenDeTarjeta(imagen)).toMatchObject({ width: 800, height: 400 })
  })

  it('una imagen de fuera de la biblioteca va tal cual', () => {
    const imagen = { url: 'https://ejemplo.com/foto.jpg', alt: 'Foto', ancho: 2000, alto: 1000 }

    expect(imagenDeTarjeta(imagen)).toEqual({
      url: 'https://ejemplo.com/foto.jpg',
      width: 2000,
      height: 1000,
      alt: 'Foto',
    })
  })
})
