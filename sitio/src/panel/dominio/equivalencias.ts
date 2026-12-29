import {
  clavePorPalabra,
  errorDePalabra,
  errorDeTermino,
  limpiarPalabra,
  limpiarTermino,
} from '@/modulos/codigo-de-producto/dominio/equivalencia'

import { normalizarParaBuscar } from './busqueda'
import { ERROR_DE_FORMULARIO, esObjeto } from './formularios'
import { soloConError } from './lectura-de-formularios'
import type { Aviso } from './respuesta-al-mensaje'
import { RUTA_DEL_INICIO } from './rutas-del-panel'

// «Buscador de códigos»: las equivalencias del buscador público del código de producto SUNAT.
// Cada una une una palabra de uso diario con el término con que el catálogo registra el producto.
export const RUTA_DE_EQUIVALENCIAS = `${RUTA_DEL_INICIO}/codigo-de-producto`
export const RUTA_DEL_BUSCADOR = '/blog/herramientas/codigo-de-producto-sunat'

export interface EquivalenciaDelPanel {
  id: number
  palabra: string
  termino: string
}

export interface EquivalenciaValidada {
  palabra: string
  termino: string
}

export interface ErroresDeEquivalencia {
  general?: string
  palabra?: string
  termino?: string
}

export const ERROR_DE_PALABRA_REPETIDA = 'Ya existe una equivalencia para esa palabra.'

// Formulario del panel lateral (`unknown`), con las mismas reglas que aplica la colección.
export function validarEquivalencia(
  entrada: unknown,
):
  | { valido: true; datos: EquivalenciaValidada }
  | { valido: false; errores: ErroresDeEquivalencia } {
  const { palabra, termino } = esObjeto(entrada) ? entrada : {}
  if (typeof palabra !== 'string' || typeof termino !== 'string')
    return { valido: false, errores: { general: ERROR_DE_FORMULARIO } }
  const datos = { palabra: limpiarPalabra(palabra), termino: limpiarTermino(termino) }
  const errores = soloConError({
    palabra: errorDePalabra(datos.palabra),
    termino: errorDeTermino(datos.termino),
  })
  if (Object.keys(errores).length > 0) return { valido: false, errores }
  return { valido: true, datos }
}

// Otra equivalencia (no la que se edita, `id`) con la misma palabra sin acentos ni mayúsculas.
export const palabraRepetida = (
  lista: readonly EquivalenciaDelPanel[],
  palabra: string,
  id: number | null,
): boolean =>
  lista.some((e) => e.id !== id && clavePorPalabra(e.palabra) === clavePorPalabra(palabra))

// Buscador del listado (en el navegador): en la palabra o en el término.
export function filtrarEquivalencias<T extends Pick<EquivalenciaDelPanel, 'palabra' | 'termino'>>(
  lista: readonly T[],
  busqueda: string,
): T[] {
  const texto = normalizarParaBuscar(busqueda)
  return lista.filter(
    (e) =>
      normalizarParaBuscar(e.palabra).includes(texto) ||
      normalizarParaBuscar(e.termino).includes(texto),
  )
}

// Lo que se escribe en el panel lateral.
export interface FormularioDeEquivalencia {
  palabra: string
  termino: string
}

export const formularioDeEquivalencia = (
  equivalencia: EquivalenciaDelPanel | null,
): FormularioDeEquivalencia => ({
  palabra: equivalencia?.palabra ?? '',
  termino: equivalencia?.termino ?? '',
})

// Se compara lo que se guardaría: mayúsculas o espacios de más en la palabra no son un cambio.
export const hayCambiosEnLaEquivalencia = (
  original: FormularioDeEquivalencia,
  actual: FormularioDeEquivalencia,
): boolean =>
  limpiarPalabra(original.palabra) !== limpiarPalabra(actual.palabra) ||
  limpiarTermino(original.termino) !== limpiarTermino(actual.termino)

// Avisos breves tras escribir.
const enElBuscador = ({ palabra, termino }: EquivalenciaValidada) =>
  `Quien busque «${palabra}» verá los resultados de «${termino}».`

export const avisoDeEquivalenciaGuardada = (
  datos: EquivalenciaValidada,
  nueva: boolean,
): Aviso => ({
  titulo: nueva ? 'Equivalencia creada' : 'Cambios guardados',
  detalle: enElBuscador(datos),
})

export const avisoDeEquivalenciaEliminada = (palabra: string): Aviso => ({
  titulo: 'Equivalencia eliminada',
  detalle: `El buscador ya no relaciona «${palabra}» con el catálogo.`,
})
