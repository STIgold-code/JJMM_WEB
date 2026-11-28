import { describe, expect, it } from 'vitest'

import {
  esFormatoNoPermitido,
  htmlDeParrafos,
  type NodoDelEditor,
  parrafosDelEditor,
} from './parrafos-del-editor'

// Nodos del DOM como objetos simples (las pruebas corren sin navegador).
const t = (texto: string): NodoDelEditor => ({
  nodeType: 3,
  nodeName: '#text',
  textContent: texto,
  childNodes: [],
})
const el = (nombre: string, hijos: NodoDelEditor[] = [], fontWeight?: string): NodoDelEditor => ({
  nodeType: 1,
  nodeName: nombre,
  textContent: null,
  childNodes: hijos,
  style: fontWeight ? { fontWeight } : {},
})
const raiz = (...hijos: NodoDelEditor[]) => el('DIV', hijos)

describe('parrafosDelEditor', () => {
  it('lee un párrafo por <p> y las negritas como partes resaltadas', () => {
    const dom = raiz(
      el('P', [t('Somos el '), el('STRONG', [t('Estudio')]), t('.')]),
      el('P', [el('B', [t('SIGE '), el('I', [t('Mype')])])]),
    )
    expect(parrafosDelEditor(dom)).toEqual([
      [
        { texto: 'Somos el ', resaltado: false },
        { texto: 'Estudio', resaltado: true },
        { texto: '.', resaltado: false },
      ],
      [{ texto: 'SIGE Mype', resaltado: true }],
    ])
  })

  it('un salto de línea y un <div> empiezan párrafo; el texto suelto también cuenta', () => {
    const dom = raiz(t('Suelto'), el('DIV', [t('Uno'), el('BR'), t('Dos')]))
    expect(parrafosDelEditor(dom).map((p) => p.map((s) => s.texto).join(''))).toEqual([
      'Suelto',
      'Uno',
      'Dos',
    ])
  })

  it('reconoce la negrita por estilo y descarta párrafos vacíos y espacios duros', () => {
    const dom = raiz(
      el('P', [el('SPAN', [t('a b')], '700')]),
      el('P', [el('BR')]),
      el('P', [el('SPAN', [t('c')], '400')]),
    )
    expect(parrafosDelEditor(dom)).toEqual([
      [{ texto: 'a b', resaltado: true }],
      [{ texto: 'c', resaltado: false }],
    ])
  })

  it('un hijo con `font-weight: normal` deshace la negrita heredada', () => {
    const dom = raiz(
      el('P', [el('STRONG', [t('Uno '), el('SPAN', [t('dos')], 'normal'), t(' tres')])]),
    )
    expect(parrafosDelEditor(dom)).toEqual([
      [
        { texto: 'Uno ', resaltado: true },
        { texto: 'dos', resaltado: false },
        { texto: ' tres', resaltado: true },
      ],
    ])
  })

  it('un editor vacío no tiene párrafos', () => {
    expect(parrafosDelEditor(raiz(el('P', [el('BR')])))).toEqual([])
  })
})

describe('esFormatoNoPermitido', () => {
  it.each([
    'formatItalic',
    'formatUnderline',
    'formatStrikeThrough',
    'formatFontColor',
    'formatJustifyCenter',
    'formatIndent',
  ])('bloquea %s', (tipo) => {
    expect(esFormatoNoPermitido(tipo)).toBe(true)
  })

  it.each(['formatBold', 'insertText', 'insertParagraph', 'deleteContentBackward', 'historyUndo'])(
    'deja pasar %s',
    (tipo) => {
      expect(esFormatoNoPermitido(tipo)).toBe(false)
    },
  )
})

describe('htmlDeParrafos', () => {
  it('escribe <p> y <strong> y escapa todo el texto', () => {
    const html = htmlDeParrafos([
      [
        { texto: '<img src=x onerror=alert(1)> & "', resaltado: false },
        { texto: "O'Brien", resaltado: true },
      ],
    ])
    expect(html).toBe(
      '<p>&lt;img src=x onerror=alert(1)&gt; &amp; &quot;<strong>O&#39;Brien</strong></p>',
    )
  })
})
