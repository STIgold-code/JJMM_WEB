import { describe, expect, it } from 'vitest'

import { tamanosDeFondo } from './tamanos-de-fondo'

describe('tamanosDeFondo', () => {
  it('en escritorio pide el ancho que cubre el alto de la portada, nunca menos que la pantalla', () => {
    expect(tamanosDeFondo({ ancho: 2560, alto: 853 })).toContain('max(100vw, 1921px)')
    expect(tamanosDeFondo({ ancho: 2560, alto: 1290 })).toContain('max(100vw, 1270px)')
  })

  it('en el celular pide la mitad del ancho que ocupa la imagen al cubrir la portada', () => {
    expect(tamanosDeFondo({ ancho: 2560, alto: 1290 })).toBe(
      '(max-width: 45.99rem) 635px, max(100vw, 1270px)',
    )
    expect(tamanosDeFondo({ ancho: 2560, alto: 853 })).toMatch(/^\(max-width: 45\.99rem\) 960px, /)
  })

  it('sin medidas conocidas pide el ancho de la pantalla', () => {
    expect(tamanosDeFondo({ ancho: 0, alto: 0 })).toBe('100vw')
    expect(tamanosDeFondo({ ancho: 1920, alto: 0 })).toBe('100vw')
  })
})
