import { normalizarTexto } from './texto'

// Coincidencias de la búsqueda marcadas sobre el nombre tal como se muestra (con sus acentos y
// mayúsculas). Se compara carácter por carácter con la misma normalización de la búsqueda.

export interface Tramo {
  readonly texto: string
  readonly resaltado: boolean
}

const ESPACIO = /\s/

// Versión comparable del nombre con un carácter por cada carácter original, para que las
// posiciones coincidan. `null` si algún carácter cambia de largo al normalizarse.
function comparablePorCaracter(nombre: string): string | null {
  let comparable = ''
  for (let posicion = 0; posicion < nombre.length; posicion++) {
    const caracter = nombre.charAt(posicion)
    const normalizado = ESPACIO.test(caracter) ? ' ' : normalizarTexto(caracter)
    if (normalizado.length !== 1) return null
    comparable += normalizado
  }
  return comparable
}

function marcas(comparable: string, fichas: readonly string[]): boolean[] {
  const marcadas = new Array<boolean>(comparable.length).fill(false)
  for (const ficha of fichas) {
    if (!ficha) continue
    for (
      let desde = comparable.indexOf(ficha);
      desde !== -1;
      desde = comparable.indexOf(ficha, desde + 1)
    )
      marcadas.fill(true, desde, desde + ficha.length)
  }
  return marcadas
}

function tramosDe(nombre: string, marcadas: readonly boolean[]): Tramo[] {
  const tramos: Tramo[] = []
  let inicio = 0
  for (let posicion = 1; posicion <= nombre.length; posicion++) {
    if (posicion < nombre.length && marcadas[posicion] === marcadas[inicio]) continue
    tramos.push({ texto: nombre.slice(inicio, posicion), resaltado: marcadas[inicio] === true })
    inicio = posicion
  }
  return tramos
}

export function resaltarCoincidencias(nombre: string, fichas: readonly string[]): Tramo[] {
  const comparable = fichas.length > 0 ? comparablePorCaracter(nombre) : null
  if (!comparable) return [{ texto: nombre, resaltado: false }]
  return tramosDe(nombre, marcas(comparable, fichas))
}
