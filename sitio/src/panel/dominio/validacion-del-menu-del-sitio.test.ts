import { describe, expect, it } from 'vitest'

import { ERROR_DE_FORMULARIO } from './formularios'
import {
  ERROR_DE_ETIQUETA,
  ERROR_DE_SECCION_INEXISTENTE,
  erroresDelItem,
  MAXIMO_DE_ITEMS,
  validarMenuDelSitio,
} from './validacion-del-menu-del-sitio'

const ANCLAS = [{ ancla: 'planes', titulo: 'Nuestros planes' }]
const VERSION = '2026-11-28T10:00:00.000Z'
const ITEM = {
  id: 'a1',
  etiqueta: ' Planes ',
  tipo: 'seccion',
  destino: '#planes',
  nuevaPestana: false,
  imagen: null,
}

const validar = (items: unknown[], actualizadoEn: unknown = VERSION) =>
  validarMenuDelSitio({ actualizadoEn, items }, ANCLAS)

describe('validarMenuDelSitio', () => {
  it('acepta un menú válido, con los textos recortados y la versión del formulario', () => {
    const externo = {
      ...ITEM,
      id: null,
      etiqueta: 'SIGEFact',
      tipo: 'externa',
      destino: 'https://sigefact.pse.pe/',
      nuevaPestana: true,
      imagen: '4',
    }
    expect(validar([ITEM, externo])).toEqual({
      valido: true,
      datos: {
        actualizadoEn: VERSION,
        items: [
          { ...ITEM, etiqueta: 'Planes' },
          { ...externo, imagen: 4 },
        ],
      },
    })
  })

  it('un menú vacío se acepta (la cabecera se dibuja sin enlaces) y una global sin guardar tampoco falla', () => {
    expect(validar([], null)).toEqual({ valido: true, datos: { actualizadoEn: null, items: [] } })
  })

  it('una sección del inicio tiene que existir: no se guarda un enlace roto', () => {
    expect(validar([{ ...ITEM, destino: '#blog' }])).toEqual({
      valido: false,
      errores: { item: { 0: { destino: ERROR_DE_SECCION_INEXISTENTE } } },
    })
  })

  it('valida el destino según su tipo: rutas con una sola / y sitios externos con https', () => {
    const resultado = validar([
      { ...ITEM, tipo: 'interna', destino: '//otro.com' },
      { ...ITEM, id: 'a2', tipo: 'externa', destino: 'http://sigefact.pse.pe/' },
      { ...ITEM, id: null, etiqueta: '   ' },
    ])
    expect(resultado).toMatchObject({
      valido: false,
      errores: {
        item: {
          0: { destino: expect.stringContaining('una sola /') },
          1: { destino: expect.stringContaining('https://') },
          2: { etiqueta: ERROR_DE_ETIQUETA },
        },
      },
    })
  })

  it('lo que no tiene la forma del formulario no se lee (datos hostiles)', () => {
    const general = { valido: false, errores: { general: ERROR_DE_FORMULARIO } }
    // Dos ítems con el mismo id copiarían la misma fila guardada.
    expect(validar([ITEM, { ...ITEM, etiqueta: 'Otra vez' }])).toEqual(general)
    expect(validarMenuDelSitio(null, ANCLAS)).toEqual(general)
    expect(validar([{ ...ITEM, tipo: 'whatsapp' }])).toEqual(general)
    expect(validar([{ ...ITEM, imagen: 'x' }])).toEqual(general)
    expect(validar([{ ...ITEM, nuevaPestana: 'sí' }])).toEqual(general)
    expect(validar([ITEM], 'ayer')).toEqual(general)
    expect(validar(Array.from({ length: MAXIMO_DE_ITEMS + 1 }, () => ITEM))).toMatchObject({
      valido: false,
      errores: { general: expect.stringContaining(String(MAXIMO_DE_ITEMS)) },
    })
  })
})

describe('erroresDelItem', () => {
  it('es la misma regla que usa el panel lateral antes de «Listo»', () => {
    expect(erroresDelItem({ etiqueta: 'Blog', tipo: 'interna', destino: '/blog' }, ANCLAS)).toEqual(
      {},
    )
    expect(
      erroresDelItem({ etiqueta: 'x'.repeat(61), tipo: 'seccion', destino: '#planes' }, ANCLAS),
    ).toHaveProperty('etiqueta')
  })
})
