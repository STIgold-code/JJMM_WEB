// Resultados de 25 en 25 («Mostrar 25 más»). La cantidad visible viaja en la URL
// (`?cantidad=50`), así funciona sin JavaScript; el tope evita páginas enormes.

export const PASO = 25
export const TOPE = 500
export const LARGO_MAXIMO_DE_CONSULTA = 100

export type ValoresDeLaUrl = Record<string, string | string[] | undefined>

export interface ParametrosDelBuscador {
  consulta: string
  cantidad: number
}

const primero = (valor: string | string[] | undefined): string =>
  (Array.isArray(valor) ? valor[0] : valor) ?? ''

// Redondea hacia arriba a un múltiplo de 25, entre 25 y el tope.
function leerCantidad(valor: string): number {
  const numero = Number(valor)
  if (!Number.isInteger(numero) || numero < PASO) return PASO
  return Math.min(TOPE, Math.ceil(numero / PASO) * PASO)
}

export function leerParametrosDelBuscador(valores: ValoresDeLaUrl): ParametrosDelBuscador {
  return {
    consulta: primero(valores.q).trim().slice(0, LARGO_MAXIMO_DE_CONSULTA),
    cantidad: leerCantidad(primero(valores.cantidad)),
  }
}

export interface SiguientePagina {
  // Cantidad que pide el enlace «Mostrar N más».
  cantidad: number
  faltan: number
  // Posición (desde 1) del primer resultado nuevo, para llevar la vista hasta él.
  primera: number
}

export function siguientePagina(mostrados: number, total: number): SiguientePagina | null {
  if (mostrados >= total || mostrados >= TOPE) return null
  return {
    cantidad: mostrados + PASO,
    faltan: Math.min(PASO, total - mostrados),
    primera: mostrados + 1,
  }
}
