import { type Catalogo, esClaveDeNivel } from './catalogo'
import { normalizarTexto } from './texto'

// Búsqueda en el catálogo (S2). Por nombre: sin acentos ni mayúsculas y con todas las palabras;
// primero los nombres que empiezan con lo escrito, luego los que tienen cada palabra al inicio de
// una palabra y al final el resto; a igual puntaje, el nombre más corto. Solo dígitos: prefijo
// del código, en el orden del catálogo.

export interface Hallazgo {
  // Posiciones en `catalogo.productos`, ya ordenadas.
  readonly indices: readonly number[]
  // Palabras buscadas (normalizadas) para resaltarlas; vacías en una búsqueda por código.
  readonly fichas: readonly string[]
}

const SOLO_DIGITOS = /^\d+$/
const LETRA_O_DIGITO = /[a-z0-9]/
const PUNTOS_AL_COMIENZO = 3
const PUNTOS_AL_INICIO_DE_PALABRA = 2
const PUNTOS_SI_EMPIEZA_CON_TODO = 4

const SIN_HALLAZGOS: Hallazgo = { indices: [], fichas: [] }

function alInicioDePalabra(nombre: string, ficha: string, desde: number): boolean {
  for (let posicion = desde; posicion !== -1; posicion = nombre.indexOf(ficha, posicion + 1)) {
    if (!LETRA_O_DIGITO.test(nombre[posicion - 1] ?? '')) return true
  }
  return false
}

function puntosDeFicha(nombre: string, ficha: string): number | null {
  const posicion = nombre.indexOf(ficha)
  if (posicion === -1) return null
  if (posicion === 0) return PUNTOS_AL_COMIENZO
  return alInicioDePalabra(nombre, ficha, posicion) ? PUNTOS_AL_INICIO_DE_PALABRA : 0
}

function puntaje(nombre: string, fichas: readonly string[], texto: string): number | null {
  let puntos = nombre.startsWith(texto) ? PUNTOS_SI_EMPIEZA_CON_TODO : 0
  for (const ficha of fichas) {
    const deLaFicha = puntosDeFicha(nombre, ficha)
    if (deLaFicha === null) return null
    puntos += deLaFicha
  }
  return puntos
}

function porNombre(catalogo: Catalogo, texto: string): Hallazgo {
  const fichas = texto.split(' ')
  const hallados: { indice: number; puntos: number; largo: number }[] = []
  catalogo.nombresComparables.forEach((nombre, indice) => {
    const puntos = puntaje(nombre, fichas, texto)
    if (puntos !== null) hallados.push({ indice, puntos, largo: nombre.length })
  })
  hallados.sort((a, b) => b.puntos - a.puntos || a.largo - b.largo || a.indice - b.indice)
  return { indices: hallados.map(({ indice }) => indice), fichas }
}

function porPrefijoDeCodigo(catalogo: Catalogo, prefijo: string): Hallazgo {
  const indices: number[] = []
  catalogo.productos.forEach(({ codigo }, indice) => {
    if (codigo.startsWith(prefijo)) indices.push(indice)
  })
  return { indices, fichas: [] }
}

export function buscarEnCatalogo(catalogo: Catalogo, consulta: string): Hallazgo {
  const texto = normalizarTexto(consulta)
  if (!texto) return SIN_HALLAZGOS
  return SOLO_DIGITOS.test(texto) ? porPrefijoDeCodigo(catalogo, texto) : porNombre(catalogo, texto)
}

// Un código o prefijo que nombra un nivel entero (`50`, `5020`, `502023` o `50202300`): la
// búsqueda ofrece además ir a ese nivel. Devuelve su clave o `null`.
export function nivelExacto(catalogo: Catalogo, consulta: string): string | null {
  const texto = consulta.trim()
  if (!SOLO_DIGITOS.test(texto)) return null
  const clave = texto.length === 8 ? texto.replace(/(00)+$/, '') : texto
  return esClaveDeNivel(clave) && catalogo.niveles.has(clave) ? clave : null
}
