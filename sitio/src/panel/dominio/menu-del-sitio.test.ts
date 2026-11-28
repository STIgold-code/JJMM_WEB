import { describe, expect, it } from 'vitest'

import { moverFila } from './filas-editables'
import {
  destinoRoto,
  detalleDelItem,
  hayCambiosEnElMenu,
  type ItemGuardado,
  itemNuevo,
  itemsDelFormulario,
  menuParaGuardar,
} from './menu-del-sitio'

const LOGO = {
  id: 4,
  url: '/api/medios/file/sigefact.png',
  alt: 'SIGEFact',
  nombre: 'sigefact.png',
}
const IMAGEN = { ...LOGO, ancho: 120, alto: 40 }

const GUARDADOS: ItemGuardado[] = [
  {
    id: 'a1',
    etiqueta: 'Planes',
    tipo: 'seccion',
    destino: '#planes',
    nuevaPestana: false,
    imagen: null,
  },
  {
    id: 'a2',
    etiqueta: 'Guía',
    tipo: 'interna',
    destino: '/guia',
    nuevaPestana: false,
    imagen: null,
  },
  {
    id: 'a3',
    etiqueta: 'SIGEFact',
    tipo: 'externa',
    destino: 'https://sigefact.pse.pe/',
    nuevaPestana: true,
    imagen: IMAGEN,
  },
]
const ANCLAS = [
  { ancla: 'planes', titulo: 'Nuestros planes' },
  { ancla: 'contacto', titulo: 'Contáctanos' },
]
const VERSION = '2026-11-28T10:00:00.000Z'

describe('formulario del menú', () => {
  it('cada ítem lleva una clave estable para la lista; no se guarda', () => {
    const items = itemsDelFormulario(GUARDADOS)
    expect(items.map((i) => i.clave)).toEqual([1, 2, 3])
    expect(menuParaGuardar(items, VERSION)).toEqual({
      actualizadoEn: VERSION,
      items: [
        {
          id: 'a1',
          etiqueta: 'Planes',
          tipo: 'seccion',
          destino: '#planes',
          nuevaPestana: false,
          imagen: null,
        },
        {
          id: 'a2',
          etiqueta: 'Guía',
          tipo: 'interna',
          destino: '/guia',
          nuevaPestana: false,
          imagen: null,
        },
        {
          id: 'a3',
          etiqueta: 'SIGEFact',
          tipo: 'externa',
          destino: 'https://sigefact.pse.pe/',
          nuevaPestana: true,
          imagen: 4,
        },
      ],
    })
  })

  it('reordenar, editar o quitar un ítem son cambios; volver al orden original no lo es', () => {
    const original = itemsDelFormulario(GUARDADOS)
    const movido = moverFila(original, 2, 0)
    expect(movido.map((i) => i.etiqueta)).toEqual(['SIGEFact', 'Planes', 'Guía'])
    expect(hayCambiosEnElMenu(original, movido)).toBe(true)
    expect(hayCambiosEnElMenu(original, moverFila(movido, 0, 2))).toBe(false)
    expect(hayCambiosEnElMenu(original, original.slice(1))).toBe(true)
    const editado = original.map((i) => (i.clave === 2 ? { ...i, nuevaPestana: true } : i))
    expect(hayCambiosEnElMenu(original, editado)).toBe(true)
  })

  it('un ítem nuevo lleva a la primera sección con ancla, o a una página si no hay ninguna', () => {
    expect(itemNuevo(ANCLAS)).toEqual({
      id: null,
      etiqueta: '',
      tipo: 'seccion',
      destino: '#planes',
      nuevaPestana: false,
      imagen: null,
    })
    expect(itemNuevo([])).toMatchObject({ tipo: 'interna', destino: '/' })
  })
})

describe('destinoRoto', () => {
  it('una sección cuyo ancla ya no existe en el inicio está rota; páginas y sitios no', () => {
    expect(destinoRoto({ tipo: 'seccion', destino: '#planes' }, ANCLAS)).toBe(false)
    expect(destinoRoto({ tipo: 'seccion', destino: '#blog' }, ANCLAS)).toBe(true)
    expect(destinoRoto({ tipo: 'interna', destino: '/blog' }, ANCLAS)).toBe(false)
  })
})

describe('detalleDelItem', () => {
  it('dice a dónde lleva, si abre otra pestaña y si lleva logo', () => {
    const [planes, , sigefact] = GUARDADOS
    if (!planes || !sigefact) throw new Error('faltan ítems de prueba')
    expect(detalleDelItem(planes)).toBe('Sección del inicio · #planes')
    expect(detalleDelItem(sigefact)).toBe(
      'Otro sitio · https://sigefact.pse.pe/ · pestaña nueva · con logo',
    )
  })
})
