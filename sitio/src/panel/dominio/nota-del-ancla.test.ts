import { describe, expect, it } from 'vitest'

import { anclaRepetida, type EnlaceASeccion, notaDelAncla } from './nota-del-ancla'

const ENLACES: EnlaceASeccion[] = [
  { texto: 'Planes', destino: '#planes', origen: 'menu' },
  { texto: 'Ver nuestros planes', destino: '#planes', origen: 'boton' },
  { texto: 'Contacto', destino: '#contacto', origen: 'menu' },
]
const datos = (original: string, actual: string, puedeEditarElMenu = true) => ({
  original,
  actual,
  enlaces: ENLACES,
  puedeEditarElMenu,
})

describe('notaDelAncla', () => {
  it('avisa (sin bloquear) cuando cambia un ancla que usan el menú y el carrusel', () => {
    const nota = notaDelAncla(datos('planes', 'tarifas'))
    expect(nota.tono).toBe('pendiente')
    expect(nota.texto).toBe(
      'El ítem «Planes» del menú y el botón «Ver nuestros planes» del carrusel llevan a #planes. Si guardas este cambio, actualiza el destino en Menú del sitio y cambia el destino en el Carrusel de portadas, o el enlace dejará de llevar a esta sección.',
    )
    expect(nota.enlaceAlMenu).toBe(true)
  })

  it('a un editor le pide que avise al administrador, sin enlace al menú', () => {
    const nota = notaDelAncla(datos('contacto', '', false))
    expect(nota.tono).toBe('pendiente')
    expect(nota.texto).toBe(
      'El ítem «Contacto» del menú lleva a #contacto. Si guardas este cambio, pide al administrador que actualice el destino en Menú del sitio, o el enlace dejará de llevar a esta sección.',
    )
    expect(nota.enlaceAlMenu).toBe(false)
  })

  it('sin cambios, dice quién lleva a la sección', () => {
    expect(notaDelAncla(datos('contacto', 'contacto'))).toEqual({
      tono: 'info',
      texto: 'El ítem «Contacto» del menú lleva aquí (#contacto).',
      enlaceAlMenu: false,
    })
  })

  it('sin ancla, o con una que nadie usa, informa', () => {
    expect(notaDelAncla(datos('', '')).texto).toBe(
      'Sin ancla: ningún enlace del menú puede llevar directo a esta sección.',
    )
    const nueva = notaDelAncla(datos('', 'clientes', false))
    expect(nueva).toEqual({
      tono: 'info',
      texto:
        'Ningún enlace del menú lleva a #clientes. El administrador puede agregar uno en Menú del sitio.',
      enlaceAlMenu: false,
    })
  })
})

describe('anclaRepetida', () => {
  it('una ancla vacía nunca se repite; una que ya usa otra sección, sí', () => {
    expect(anclaRepetida(['planes', ''], '')).toBe(false)
    expect(anclaRepetida(['planes'], 'planes')).toBe(true)
    expect(anclaRepetida(['planes'], 'servicios')).toBe(false)
  })
})
