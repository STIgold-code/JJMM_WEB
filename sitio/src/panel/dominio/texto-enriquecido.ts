import type { SegmentoDeTexto } from '@/modulos/portada/dominio/texto-resaltado'

import { esObjeto } from './formularios'

// La presentación de «Quiénes somos» es un campo richText (Lexical). El sitio solo dibuja párrafos
// con negritas (`parrafosDeTextoEnriquecido`), así que el panel la edita como párrafos con partes
// resaltadas. Un valor guardado con cualquier otra cosa (enlaces, listas, títulos, imágenes,
// cursivas, alineación…) no se puede representar aquí: se declara no soportado y nunca se
// reescribe, así no se pierde nada en silencio.
export type Parrafo = SegmentoDeTexto[]

export type LecturaDeTextoEnriquecido =
  { soportado: true; parrafos: Parrafo[] } | { soportado: false }

// Lexical guarda los estilos de texto como banderas de bits; 1 es negrita.
const FORMATO_NORMAL = 0
const FORMATO_NEGRITA = 1

export interface NodoDeTexto {
  type: 'text'
  text: string
  format: number
  detail: number
  mode: string
  style: string
  version: number
}

export interface NodoDeParrafo {
  type: string
  version: number
  children: NodoDeTexto[]
  [clave: string]: unknown
}

// Los mismos valores que escribe la carga inicial (`semilla/carga/texto-enriquecido.ts`).
const PARRAFO_BASE = {
  type: 'paragraph',
  format: '',
  indent: 0,
  version: 1,
  direction: 'ltr',
  textFormat: FORMATO_NORMAL,
  textStyle: '',
}

const ausenteO = (valor: unknown, permitido: unknown): boolean =>
  valor === undefined || valor === permitido

// Las únicas claves que el panel sabe reescribir. Cualquier otra (por ejemplo el estado de nodo
// `$` de Lexical) se perdería al guardar: el nodo se declara no soportado.
const CLAVES_DE_TEXTO = new Set(['type', 'text', 'format', 'detail', 'mode', 'style', 'version'])
const CLAVES_DE_PARRAFO = new Set([
  'type',
  'children',
  'version',
  'format',
  'indent',
  'direction',
  'textFormat',
  'textStyle',
])

const soloClaves = (nodo: Record<string, unknown>, conocidas: ReadonlySet<string>): boolean =>
  Object.keys(nodo).every((clave) => conocidas.has(clave))

// Sin modo, estilo ni detalle propios: lo único que el sitio dibuja y el panel reescribe.
const esTextoSimple = (nodo: Record<string, unknown>): boolean =>
  soloClaves(nodo, CLAVES_DE_TEXTO) &&
  ausenteO(nodo.mode, 'normal') &&
  ausenteO(nodo.style, '') &&
  ausenteO(nodo.detail, 0)

function leerTexto(nodo: unknown): SegmentoDeTexto | null {
  if (!esObjeto(nodo) || nodo.type !== 'text' || typeof nodo.text !== 'string') return null
  if (!esTextoSimple(nodo)) return null
  const formato = nodo.format ?? FORMATO_NORMAL
  if (formato !== FORMATO_NORMAL && formato !== FORMATO_NEGRITA) return null
  return { texto: nodo.text, resaltado: formato === FORMATO_NEGRITA }
}

function leerParrafo(nodo: unknown): Parrafo | null {
  if (!esObjeto(nodo) || nodo.type !== 'paragraph' || !Array.isArray(nodo.children)) return null
  if (!ausenteO(nodo.indent, 0) || !ausenteO(nodo.format, '')) return null
  if (!soloClaves(nodo, CLAVES_DE_PARRAFO)) return null
  const segmentos = nodo.children.map(leerTexto)
  return segmentos.every((s): s is SegmentoDeTexto => s !== null) ? segmentos : null
}

// Une partes vecinas con el mismo formato y quita las vacías y los párrafos sin texto (el sitio
// tampoco los dibuja). Es la forma con que se comparan y se guardan los párrafos.
export function normalizarParrafos(parrafos: readonly Parrafo[]): Parrafo[] {
  return parrafos
    .map((parrafo) =>
      parrafo.reduce<Parrafo>((unidos, { texto, resaltado }) => {
        const ultimo = unidos.at(-1)
        if (texto === '') return unidos
        if (ultimo?.resaltado === resaltado)
          return [...unidos.slice(0, -1), { texto: ultimo.texto + texto, resaltado }]
        return [...unidos, { texto, resaltado }]
      }, []),
    )
    .filter((parrafo) => parrafo.some(({ texto }) => texto.trim() !== ''))
}

export function leerTextoEnriquecido(valor: unknown): LecturaDeTextoEnriquecido {
  const raiz = esObjeto(valor) ? valor.root : undefined
  if (!esObjeto(raiz) || !ausenteO(raiz.type, 'root') || !Array.isArray(raiz.children))
    return { soportado: false }
  const parrafos = raiz.children.map(leerParrafo)
  if (!parrafos.every((p): p is Parrafo => p !== null)) return { soportado: false }
  return { soportado: true, parrafos: normalizarParrafos(parrafos) }
}

const nodoDeTexto = ({ texto, resaltado }: SegmentoDeTexto): NodoDeTexto => ({
  type: 'text',
  text: texto,
  format: resaltado ? FORMATO_NEGRITA : FORMATO_NORMAL,
  detail: 0,
  mode: 'normal',
  style: '',
  version: 1,
})

// Los párrafos guardados que la lectura conserva (los que tienen texto), en su orden: así la
// posición de cada uno coincide con la del párrafo leído y del formulario.
const parrafosConTexto = (guardados: readonly unknown[]) =>
  guardados.filter((nodo) => {
    const parrafo = leerParrafo(nodo)
    return parrafo !== null && normalizarParrafos([parrafo]).length > 0
  })

// Los párrafos como nodos de Lexical. Cada párrafo conserva las propiedades del párrafo guardado
// con texto que ocupaba su lugar (dirección, versión…); uno nuevo toma las de la carga inicial.
export function parrafosALexical(
  parrafos: readonly Parrafo[],
  guardados: readonly unknown[] = [],
): NodoDeParrafo[] {
  const previos = parrafosConTexto(guardados)
  return normalizarParrafos(parrafos).map((parrafo, indice) => {
    const previo = previos[indice]
    const base = esObjeto(previo) && previo.type === 'paragraph' ? previo : PARRAFO_BASE
    const version = typeof base.version === 'number' ? base.version : PARRAFO_BASE.version
    return { ...base, type: 'paragraph', version, children: parrafo.map(nodoDeTexto) }
  })
}

// Texto plano de los párrafos (para contar caracteres y saber si hay algo escrito).
export const textoDeLosParrafos = (parrafos: readonly Parrafo[]): string =>
  parrafos.map((parrafo) => parrafo.map(({ texto }) => texto).join('')).join('\n')
