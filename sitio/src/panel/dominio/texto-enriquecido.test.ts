import { describe, expect, it } from 'vitest'

import { aTextoEnriquecido } from '@/semilla/carga/texto-enriquecido'
import { PAGINA_DE_INICIO } from '@/semilla/datos/pagina-de-inicio'

import {
  leerTextoEnriquecido,
  normalizarParrafos,
  parrafosALexical,
  textoDeLosParrafos,
} from './texto-enriquecido'

// Lo que guarda la carga inicial: el mismo JSON que hay en producción.
const SEMILLA = aTextoEnriquecido(PAGINA_DE_INICIO.quienesSomos.presentacion)

const texto = (text: string, format = 0) => ({
  type: 'text',
  text,
  format,
  detail: 0,
  mode: 'normal',
  style: '',
  version: 1,
})
const parrafo = (...children: object[]) => ({ type: 'paragraph', version: 1, children })
const raiz = (...children: object[]) => ({ root: { type: 'root', children } })

describe('leerTextoEnriquecido', () => {
  it('lee la presentación de la semilla como párrafos con sus partes resaltadas', () => {
    const lectura = leerTextoEnriquecido(SEMILLA)
    expect(lectura.soportado).toBe(true)
    if (!lectura.soportado) return
    expect(lectura.parrafos).toHaveLength(1)
    expect(lectura.parrafos[0]?.slice(0, 2)).toEqual([
      { texto: 'Somos el ', resaltado: false },
      { texto: 'Estudio Contable JJMM S.A.C.', resaltado: true },
    ])
    expect(lectura.parrafos[0]?.filter((s) => s.resaltado).map((s) => s.texto)).toEqual([
      'Estudio Contable JJMM S.A.C.',
      'Sistema de Gestión de Calidad Genuino',
      'SIGE Mype',
    ])
  })

  it('vuelve a escribir la semilla idéntica (ida y vuelta sin pérdida)', () => {
    const lectura = leerTextoEnriquecido(SEMILLA)
    if (!lectura.soportado) throw new Error('la semilla debería ser soportada')
    expect(parrafosALexical(lectura.parrafos, SEMILLA.root.children)).toEqual(SEMILLA.root.children)
  })

  it.each([
    ['un enlace', raiz(parrafo({ type: 'link', url: 'https://x.pe', children: [texto('a')] }))],
    ['una lista', raiz({ type: 'list', listType: 'bullet', children: [] })],
    ['un título', raiz({ type: 'heading', tag: 'h2', children: [texto('a')] })],
    ['una imagen', raiz({ type: 'upload', relationTo: 'medios', value: 3 })],
    ['un salto de línea', raiz(parrafo(texto('a'), { type: 'linebreak', version: 1 }))],
    ['una cursiva', raiz(parrafo(texto('a', 2)))],
    ['negrita y cursiva', raiz(parrafo(texto('a', 3)))],
    ['un estilo en línea', raiz(parrafo({ ...texto('a'), style: 'color: red' }))],
    ['un párrafo centrado', raiz({ ...parrafo(texto('a')), format: 'center' })],
    ['un párrafo con sangría', raiz({ ...parrafo(texto('a')), indent: 1 })],
    ['un texto con estado de nodo ($)', raiz(parrafo({ ...texto('a'), $: { color: 'rojo' } }))],
    ['un párrafo con una clave desconocida', raiz({ ...parrafo(texto('a')), $: { x: 1 } })],
    ['un valor sin raíz', { otra: 1 }],
    ['un valor vacío', null],
  ])('declara no soportado un valor con %s', (_, valor) => {
    expect(leerTextoEnriquecido(valor)).toEqual({ soportado: false })
  })

  it('une partes vecinas con el mismo formato y quita párrafos vacíos', () => {
    const valor = raiz(parrafo(texto('Hola '), texto('mundo'), texto('!', 1)), parrafo(texto('  ')))
    expect(leerTextoEnriquecido(valor)).toEqual({
      soportado: true,
      parrafos: [
        [
          { texto: 'Hola mundo', resaltado: false },
          { texto: '!', resaltado: true },
        ],
      ],
    })
  })
})

describe('parrafosALexical', () => {
  it('escribe negritas con la bandera 1 y un párrafo nuevo con los valores de la carga inicial', () => {
    const nodos = parrafosALexical([
      [
        { texto: 'Somos ', resaltado: false },
        { texto: 'JJMM', resaltado: true },
      ],
    ])
    expect(nodos).toEqual(aTextoEnriquecido(['Somos [JJMM]']).root.children)
  })

  it('conserva las propiedades del párrafo guardado en su lugar y no guarda partes vacías', () => {
    const guardado = { ...parrafo(texto('x')), direction: 'rtl', textFormat: 1 }
    const [nodo] = parrafosALexical(
      [
        [
          { texto: '', resaltado: true },
          { texto: 'Nuevo', resaltado: false },
        ],
      ],
      [guardado],
    )
    expect(nodo).toMatchObject({ type: 'paragraph', direction: 'rtl', textFormat: 1 })
    expect(nodo?.children).toEqual([texto('Nuevo')])
  })
})

describe('parrafosALexical con párrafos vacíos guardados', () => {
  it('toma las propiedades del párrafo con texto que ocupa el lugar, sin correrse', () => {
    const vacio = { ...parrafo(texto('  ')), direction: 'rtl' }
    const conTexto = { ...parrafo(texto('Uno')), direction: 'ltr', textFormat: 1 }
    const guardado = raiz(vacio, conTexto)
    const lectura = leerTextoEnriquecido(guardado)
    if (!lectura.soportado) throw new Error('debería ser soportado')
    const [nodo] = parrafosALexical(lectura.parrafos, guardado.root.children)
    expect(nodo).toMatchObject({ direction: 'ltr', textFormat: 1 })
  })
})

describe('normalizarParrafos y textoDeLosParrafos', () => {
  it('cuenta el texto de todos los párrafos', () => {
    const parrafos = normalizarParrafos([
      [{ texto: 'Uno', resaltado: false }],
      [],
      [{ texto: 'Dos', resaltado: true }],
    ])
    expect(parrafos).toHaveLength(2)
    expect(textoDeLosParrafos(parrafos)).toBe('Uno\nDos')
  })
})
