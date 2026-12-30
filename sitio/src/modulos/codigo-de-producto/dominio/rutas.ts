import { PASO } from './paginado'

// Rutas públicas del buscador (S7). Cada nivel del catálogo tiene su página indexable.
export const RUTA_DEL_BUSCADOR = '/blog/herramientas/codigo-de-producto-sunat'

// Publicación del blog que explica el código de producto.
export const RUTA_DE_LA_GUIA = '/blog/codigo-de-producto-sunat'

export const NOMBRE_DEL_BUSCADOR = 'Código de producto SUNAT'

export const rutaDeNivel = (clave: string): string =>
  clave ? `${RUTA_DEL_BUSCADOR}/${clave}` : RUTA_DEL_BUSCADOR

interface Consulta {
  q?: string
  cantidad?: number
  // Posición del resultado al que se lleva la vista (`#resultado-26`).
  ancla?: number
}

// Ruta con su consulta. La cantidad por defecto (25) no se escribe.
export function rutaConConsulta(ruta: string, { q, cantidad, ancla }: Consulta): string {
  const parametros = new URLSearchParams()
  if (q) parametros.set('q', q)
  if (cantidad && cantidad > PASO) parametros.set('cantidad', String(cantidad))
  const texto = parametros.toString()
  const consulta = texto ? `?${texto}` : ''
  return `${ruta}${consulta}${ancla ? `#${idDeResultado(ancla)}` : ''}`
}

export const rutaDeBusqueda = (q: string): string => rutaConConsulta(RUTA_DEL_BUSCADOR, { q })

// Título con el que se comparte una búsqueda: «Código de producto SUNAT: gaseosa».
export const tituloDeBusqueda = (q: string): string =>
  q ? `${NOMBRE_DEL_BUSCADOR}: ${q}` : NOMBRE_DEL_BUSCADOR

export const idDeResultado = (posicion: number): string => `resultado-${posicion}`
