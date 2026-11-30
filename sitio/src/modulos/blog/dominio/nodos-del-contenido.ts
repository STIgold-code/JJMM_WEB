import { abreEnPestanaNueva, tipoDeEnlace } from './enlaces-del-contenido'
import { esObjeto } from '@/compartido/dominio/objetos'

// Reglas por nodo del contenido de una publicación (Lexical). Solo se acepta lo que produce el
// editor del panel y dibuja el sitio público: cualquier otra clave, valor o tipo de nodo hace
// que el contenido se declare no soportado, nunca se descarta en silencio.
export type Nodo = Record<string, unknown>

export interface Recuento {
  nodos: number
  caracteres: number
  imagenes: Set<number>
}

// Lexical guarda negrita (1) y cursiva (2) como bits; no se aceptan otros formatos.
const FORMATOS_DE_TEXTO: ReadonlySet<unknown> = new Set([0, 1, 2, 3])
const DIRECCIONES: ReadonlySet<unknown> = new Set([null, 'ltr', 'rtl'])
// Id de nodo de Payload (enlace e imagen): un ObjectId en hexadecimal.
export const ID_DE_NODO = /^[0-9a-f]{24}$/

const CLAVES_DE_TEXTO = ['type', 'text', 'format', 'detail', 'mode', 'style', 'version']
export const CLAVES_DE_ELEMENTO = [
  'type',
  'children',
  'direction',
  'format',
  'indent',
  'version',
  'textFormat',
  'textStyle',
]

export const soloClaves = (nodo: Nodo, permitidas: readonly string[]): boolean =>
  Object.keys(nodo).every((clave) => permitidas.includes(clave))

export const hijosDe = (nodo: Nodo): unknown[] =>
  Array.isArray(nodo.children) ? nodo.children : []

const esVersion = (valor: unknown): boolean =>
  typeof valor === 'number' && Number.isInteger(valor) && valor >= 1 && valor <= 3

// Sin alineación, sin sangría y, si guarda el formato del próximo texto, solo negrita y cursiva.
export function esElementoLimpio(nodo: Nodo): boolean {
  return (
    Array.isArray(nodo.children) &&
    DIRECCIONES.has(nodo.direction ?? null) &&
    nodo.format === '' &&
    nodo.indent === 0 &&
    esVersion(nodo.version) &&
    (nodo.textFormat === undefined || FORMATOS_DE_TEXTO.has(nodo.textFormat)) &&
    (nodo.textStyle === undefined || nodo.textStyle === '')
  )
}

function revisarTexto(nodo: Nodo, recuento: Recuento): boolean {
  if (!soloClaves(nodo, CLAVES_DE_TEXTO) || typeof nodo.text !== 'string') return false
  recuento.caracteres += nodo.text.length
  return (
    FORMATOS_DE_TEXTO.has(nodo.format) &&
    nodo.detail === 0 &&
    nodo.mode === 'normal' &&
    nodo.style === '' &&
    nodo.version === 1
  )
}

const esSalto = (nodo: Nodo): boolean => soloClaves(nodo, ['type', 'version']) && nodo.version === 1

// `fields` de un enlace de Payload: dirección propia (`custom`) y si abre otra pestaña, que debe
// ser la que corresponde a su tipo (así el sitio pone `target` y `rel` donde van).
function camposDeEnlaceValidos(campos: unknown): boolean {
  if (!esObjeto(campos) || !soloClaves(campos, ['linkType', 'url', 'newTab'])) return false
  if (campos.linkType !== 'custom' || typeof campos.url !== 'string') return false
  const tipo = tipoDeEnlace(campos.url)
  return tipo !== null && campos.newTab === abreEnPestanaNueva(tipo)
}

function revisarEnlace(nodo: Nodo, recuento: Recuento): boolean {
  if (!soloClaves(nodo, [...CLAVES_DE_ELEMENTO, 'fields', 'id']) || !esElementoLimpio(nodo))
    return false
  if (nodo.id !== undefined && !(typeof nodo.id === 'string' && ID_DE_NODO.test(nodo.id)))
    return false
  const hijos = hijosDe(nodo)
  if (!camposDeEnlaceValidos(nodo.fields) || hijos.length === 0) return false
  return hijos.every((hijo) => revisarEnLinea(hijo, recuento, false))
}

// Lo que va dentro de un párrafo, título, cita o elemento de lista.
export function revisarEnLinea(nodo: unknown, recuento: Recuento, conEnlaces = true): boolean {
  if (!esObjeto(nodo)) return false
  recuento.nodos += 1
  if (nodo.type === 'text') return revisarTexto(nodo, recuento)
  if (nodo.type === 'linebreak') return esSalto(nodo)
  if (nodo.type === 'link' && conEnlaces) return revisarEnlace(nodo, recuento)
  return false
}

// Un elemento que solo contiene texto, saltos y enlaces, con las claves dadas.
export function revisarElementoDeTexto(nodo: Nodo, claves: readonly string[], recuento: Recuento) {
  if (!soloClaves(nodo, claves) || !esElementoLimpio(nodo)) return false
  return hijosDe(nodo).every((hijo) => revisarEnLinea(hijo, recuento))
}
