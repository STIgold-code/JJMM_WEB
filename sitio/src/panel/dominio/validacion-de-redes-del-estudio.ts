import { esUrlHttps } from '@/compartido/dominio/destino-de-enlace'

import { LARGOS_DEL_ESTUDIO, MAXIMO_DE_REDES } from './datos-del-estudio'
import { soloConError, textoDemasiadoLargo } from './lectura-de-formularios'
import type { RedLeida } from './lectura-de-datos-del-estudio'

// Las redes sociales de «Datos del estudio»: una por red (la barra superior dibuja un ícono por
// cada una) y cada dirección https, la misma regla que `validarUrlHttps` de la global.
export interface ErroresDeRedes {
  redes?: string
  // El error de cada red, por su posición en la lista enviada.
  red?: Record<number, { red?: string; url?: string }>
}

export const ERROR_DE_RED_REPETIDA = 'Esta red ya está en la lista.'
export const ERROR_DE_URL_DE_RED =
  'Ingresa una dirección https://, por ejemplo https://www.facebook.com/…'

// Posiciones de las redes que repiten una anterior (también se marcan mientras se elige).
export function redesRepetidas(redes: readonly Pick<RedLeida, 'red'>[]): number[] {
  return redes.flatMap((actual, posicion) =>
    redes.findIndex((otra) => otra.red === actual.red) < posicion ? [posicion] : [],
  )
}

function errorDeUrl(url: string): string | null {
  if (url.length > LARGOS_DEL_ESTUDIO.url) return textoDemasiadoLargo(LARGOS_DEL_ESTUDIO.url)
  return esUrlHttps(url) ? null : ERROR_DE_URL_DE_RED
}

export function erroresDeRedes(redes: readonly RedLeida[]): ErroresDeRedes {
  if (redes.length > MAXIMO_DE_REDES)
    return { redes: `Puedes poner hasta ${MAXIMO_DE_REDES} redes, una de cada una.` }
  const repetidas = redesRepetidas(redes)
  const red: NonNullable<ErroresDeRedes['red']> = {}
  redes.forEach(({ url }, posicion) => {
    const repetida = repetidas.includes(posicion) ? ERROR_DE_RED_REPETIDA : null
    const errores = soloConError({ red: repetida, url: errorDeUrl(url) })
    if (Object.keys(errores).length > 0) red[posicion] = errores
  })
  return Object.keys(red).length > 0 ? { red } : {}
}
