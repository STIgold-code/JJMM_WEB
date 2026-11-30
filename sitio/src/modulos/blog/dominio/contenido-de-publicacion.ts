import { esObjeto } from '@/compartido/dominio/objetos'

import {
  CLAVES_DE_ELEMENTO,
  esElementoLimpio,
  hijosDe,
  ID_DE_NODO,
  type Nodo,
  type Recuento,
  revisarElementoDeTexto,
  soloClaves,
} from './nodos-del-contenido'

// Contenido de una publicación: el estado de Lexical que guarda el campo `contenido`. El panel
// solo edita (y el servidor solo acepta) párrafos, títulos 2 y 3, listas con viñetas o
// numeradas, citas, negrita, cursiva, enlaces, saltos de línea e imágenes de Imágenes: lo que
// produce su barra y dibuja el sitio público. Un contenido guardado con otra cosa (por ejemplo,
// desde el /admin antes de esta regla) se declara no soportado: el panel lo muestra sin editarlo y
// nunca lo reescribe. La colección `publicaciones` aplica la misma regla a todo lo que se guarda
// (`revisar-contenido-de-publicacion.ts`), así el /admin y la API tampoco guardan otra cosa.
export type RevisionDeContenido =
  { soportado: true; imagenes: number[] } | { soportado: false; motivo: 'no-soportado' | 'grande' }

// Topes del servidor: ningún artículo real se acerca.
export const MAXIMO_DE_NODOS = 5000
export const MAXIMO_DE_CARACTERES = 100_000

const TITULOS: ReadonlySet<unknown> = new Set(['h2', 'h3'])
const ETIQUETA_DE_LISTA: Readonly<Record<string, string>> = { bullet: 'ul', number: 'ol' }

function revisarElementoDeLista(nodo: unknown, recuento: Recuento): boolean {
  if (!esObjeto(nodo) || nodo.type !== 'listitem') return false
  recuento.nodos += 1
  if (nodo.checked !== undefined || !Number.isSafeInteger(nodo.value)) return false
  return revisarElementoDeTexto(nodo, [...CLAVES_DE_ELEMENTO, 'checked', 'value'], recuento)
}

function revisarLista(nodo: Nodo, recuento: Recuento): boolean {
  if (!soloClaves(nodo, [...CLAVES_DE_ELEMENTO, 'listType', 'start', 'tag'])) return false
  const etiqueta = typeof nodo.listType === 'string' ? ETIQUETA_DE_LISTA[nodo.listType] : null
  if (!etiqueta || nodo.tag !== etiqueta || !esElementoLimpio(nodo)) return false
  if (enteroPositivo(nodo.start) === null) return false
  const hijos = hijosDe(nodo)
  return hijos.length > 0 && hijos.every((hijo) => revisarElementoDeLista(hijo, recuento))
}

const CLAVES_DE_IMAGEN = ['type', 'version', 'format', 'id', 'fields', 'relationTo', 'value']

// Sin campos propios (texto alternativo u otros): el panel no los edita ni los conservaría.
const sinCampos = (campos: unknown): boolean =>
  campos === undefined || campos === null || (esObjeto(campos) && Object.keys(campos).length === 0)

const enteroPositivo = (valor: unknown): number | null =>
  typeof valor === 'number' && Number.isSafeInteger(valor) && valor > 0 ? valor : null

// Nodo `upload` de Payload: una imagen de `medios` guardada por su id (`value`).
function revisarImagen(nodo: Nodo, recuento: Recuento): boolean {
  if (!soloClaves(nodo, CLAVES_DE_IMAGEN) || nodo.version !== 3 || nodo.format !== '') return false
  const conId = typeof nodo.id === 'string' && ID_DE_NODO.test(nodo.id)
  const medio = enteroPositivo(nodo.value)
  if (!conId || !sinCampos(nodo.fields) || nodo.relationTo !== 'medios' || medio === null)
    return false
  recuento.imagenes.add(medio)
  return true
}

function revisarBloque(nodo: unknown, recuento: Recuento): boolean {
  if (!esObjeto(nodo)) return false
  recuento.nodos += 1
  if (nodo.type === 'paragraph') return revisarElementoDeTexto(nodo, CLAVES_DE_ELEMENTO, recuento)
  if (nodo.type === 'quote') return revisarElementoDeTexto(nodo, CLAVES_DE_ELEMENTO, recuento)
  if (nodo.type === 'heading')
    return (
      TITULOS.has(nodo.tag) &&
      revisarElementoDeTexto(nodo, [...CLAVES_DE_ELEMENTO, 'tag'], recuento)
    )
  if (nodo.type === 'list') return revisarLista(nodo, recuento)
  if (nodo.type === 'upload') return revisarImagen(nodo, recuento)
  return false
}

const excedido = ({ nodos, caracteres }: Recuento): boolean =>
  nodos > MAXIMO_DE_NODOS || caracteres > MAXIMO_DE_CARACTERES

export function revisarContenido(valor: unknown): RevisionDeContenido {
  const raiz = esObjeto(valor) && soloClaves(valor, ['root']) ? valor.root : undefined
  if (!esObjeto(raiz) || raiz.type !== 'root' || !soloClaves(raiz, CLAVES_DE_ELEMENTO))
    return { soportado: false, motivo: 'no-soportado' }
  if (!esElementoLimpio(raiz)) return { soportado: false, motivo: 'no-soportado' }
  const recuento: Recuento = { nodos: 0, caracteres: 0, imagenes: new Set() }
  for (const bloque of hijosDe(raiz)) {
    const valido = revisarBloque(bloque, recuento)
    if (excedido(recuento)) return { soportado: false, motivo: 'grande' }
    if (!valido) return { soportado: false, motivo: 'no-soportado' }
  }
  return { soportado: true, imagenes: [...recuento.imagenes].sort((a, b) => a - b) }
}

// Un contenido vacío: lo que guarda un borrador sin texto (un párrafo vacío, como Lexical).
export function contenidoVacio() {
  const elemento = { direction: null, format: '', indent: 0, version: 1 }
  const parrafo = { children: [], ...elemento, type: 'paragraph', textFormat: 0, textStyle: '' }
  return { root: { children: [parrafo], ...elemento, type: 'root' } }
}

function hayAlgoVisible(nodo: unknown): boolean {
  if (!esObjeto(nodo)) return false
  if (nodo.type === 'upload') return true
  if (nodo.type === 'text') return typeof nodo.text === 'string' && nodo.text.trim() !== ''
  return Array.isArray(nodo.children) && nodo.children.some(hayAlgoVisible)
}

// Para publicar hace falta texto que se vea o una imagen (un párrafo con espacios no cuenta).
export function tieneTextoVisible(contenido: unknown): boolean {
  return esObjeto(contenido) && hayAlgoVisible(contenido.root)
}

const textoDe = (nodo: unknown): string => {
  if (!esObjeto(nodo)) return ''
  if (typeof nodo.text === 'string') return nodo.text
  return Array.isArray(nodo.children) ? nodo.children.map(textoDe).join('') : ''
}

// El texto de un contenido que el editor no admite, bloque por bloque, para mostrarlo sin editar.
export function textoPlanoDelContenido(contenido: unknown): string[] {
  const raiz = esObjeto(contenido) && esObjeto(contenido.root) ? contenido.root : null
  const bloques = raiz && Array.isArray(raiz.children) ? raiz.children : []
  return bloques
    .map((bloque) => textoDe(bloque).trim())
    .filter((texto) => texto !== '')
    .slice(0, 200)
}
