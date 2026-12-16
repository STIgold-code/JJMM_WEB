import { normalizarTexto } from './texto'

// Una equivalencia une una palabra de uso diario («gaseosa») con el término con que el catálogo
// registra ese producto («refrescos»). El buscador la usa cuando lo escrito no aparece en el
// catálogo o para sugerir cómo lo llama.
export interface Equivalencia {
  palabra: string
  termino: string
}

export const LARGO_DE_PALABRA = { minimo: 2, maximo: 60 } as const
export const LARGO_DE_TERMINO = { minimo: 2, maximo: 80 } as const

const ESPACIOS = /\s+/g
// Solo dígitos (con o sin espacios): el buscador lo lee como un código, no como una palabra.
const SOLO_DIGITOS = /^[\d\s]+$/

// Sin espacios al inicio ni al final y con espacios simples entre palabras.
export const limpiarTermino = (texto: string): string => texto.replace(ESPACIOS, ' ').trim()

// Además, en minúsculas: así se guarda la palabra.
export const limpiarPalabra = (texto: string): string => limpiarTermino(texto).toLowerCase()

// Forma con que se compara una palabra: dos palabras que solo difieren en acentos o mayúsculas
// son la misma equivalencia. Es la misma forma con que el buscador compara lo que se escribe.
export const clavePorPalabra = (palabra: string): string => normalizarTexto(palabra)

function errorDeLargo(texto: string, largo: { minimo: number; maximo: number }, larga: boolean) {
  if (texto.length < largo.minimo) return `Usa al menos ${largo.minimo} caracteres.`
  if (texto.length > largo.maximo)
    return `Es demasiado ${larga ? 'larga' : 'largo'}: usa hasta ${largo.maximo} caracteres.`
  return null
}

// Reglas de la palabra ya limpia (`limpiarPalabra`). `null`: es válida.
export function errorDePalabra(palabra: string): string | null {
  if (palabra === '') return 'Escribe la palabra.'
  if (SOLO_DIGITOS.test(palabra))
    return 'Escribe una palabra: lo que tiene solo números se busca como código.'
  return errorDeLargo(palabra, LARGO_DE_PALABRA, true)
}

// Reglas del término ya limpio (`limpiarTermino`). `null`: es válido.
export function errorDeTermino(termino: string): string | null {
  if (termino === '') return 'Escribe el término del catálogo.'
  return errorDeLargo(termino, LARGO_DE_TERMINO, false)
}

// Lo que usa el buscador: la clave de cada palabra y el término que se busca en su lugar.
export function mapaDeEquivalencias(
  equivalencias: readonly Equivalencia[],
): ReadonlyMap<string, string> {
  return new Map(equivalencias.map(({ palabra, termino }) => [clavePorPalabra(palabra), termino]))
}
