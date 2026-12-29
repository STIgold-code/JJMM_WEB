import { validarDestino } from '@/compartido/dominio/destino-de-enlace'

import type { ErroresDeSeccion } from './errores-de-seccion'
import { ERROR_DE_FORMULARIO, esObjeto } from './formularios'
import { leerTexto, soloConError, textoDemasiadoLargo } from './lectura-de-formularios'
import { leerIdDeSeccion, type TipoDeSeccionEditable, esTipoEditable } from './seccion-del-inicio'
import { type ContenidoValidado, validarContenido } from './validacion-de-contenido-de-seccion'
import { errorObligatorio, errorOpcional } from './validacion-de-textos'
import { leerMarcaDeTiempo } from './version-de-global'

// Validación en el servidor del formulario de una sección del inicio (`unknown`): la forma, luego
// las reglas del bloque (las de `camposDeSeccion` y las propias de cada tipo) más topes contra
// entradas desmedidas. Así el error llega junto a su campo antes de tocar Payload.
export interface EncabezadoValidado {
  titulo: string
  bajada: string | null
  // Vacía: la sección no tiene ancla (el sitio no le pone `id`).
  ancla: string
}

export interface SeccionValidada {
  seccion: string
  actualizadoEn: string
  encabezado: EncabezadoValidado
  contenido: ContenidoValidado
}

export type ValidacionDeSeccion =
  { valido: true; datos: SeccionValidada } | { valido: false; errores: ErroresDeSeccion }

export const LARGOS_DEL_ENCABEZADO = { titulo: 200, bajada: 500, ancla: 60 } as const

export const ERROR_TITULO_VACIO = 'Escribe el título de la sección.'
// El mismo texto que el bloque (`camposDeSeccion`).
export const ERROR_DE_ANCLA = 'Usa minúsculas, números y guiones, sin #. Por ejemplo «planes».'

export function errorDelAncla(ancla: string): string | null {
  if (ancla === '') return null
  if (ancla.length > LARGOS_DEL_ENCABEZADO.ancla)
    return textoDemasiadoLargo(LARGOS_DEL_ENCABEZADO.ancla)
  return validarDestino('seccion', `#${ancla}`) === null ? null : ERROR_DE_ANCLA
}

interface Sobre {
  seccion: string
  actualizadoEn: string
  tipo: TipoDeSeccionEditable
  titulo: string
  bajada: string
  ancla: string
}

function leerSobre(entrada: Record<string, unknown>): Sobre | null {
  const seccion = leerIdDeSeccion(entrada.seccion)
  const actualizadoEn = leerMarcaDeTiempo(entrada.actualizadoEn)
  const [titulo, bajada, ancla] = [entrada.titulo, entrada.bajada, entrada.ancla].map(leerTexto)
  const { tipo } = entrada
  if (!seccion || !actualizadoEn || !esTipoEditable(tipo)) return null
  if (titulo == null || bajada == null || ancla == null) return null
  return { seccion, actualizadoEn, tipo, titulo, bajada, ancla }
}

const erroresDelEncabezado = ({ titulo, bajada, ancla }: Sobre) =>
  soloConError({
    titulo: errorObligatorio(titulo, ERROR_TITULO_VACIO, LARGOS_DEL_ENCABEZADO.titulo),
    bajada: errorOpcional(bajada, LARGOS_DEL_ENCABEZADO.bajada),
    ancla: errorDelAncla(ancla),
  })

export function validarSeccion(entrada: unknown): ValidacionDeSeccion {
  const sobre = esObjeto(entrada) ? leerSobre(entrada) : null
  if (!esObjeto(entrada) || !sobre)
    return { valido: false, errores: { general: ERROR_DE_FORMULARIO } }
  const contenido = validarContenido(sobre.tipo, entrada, sobre)
  if (!contenido.valido && contenido.errores.general) return contenido
  const errores = { ...erroresDelEncabezado(sobre), ...(contenido.valido ? {} : contenido.errores) }
  if (!contenido.valido || Object.keys(errores).length > 0) return { valido: false, errores }
  const { seccion, actualizadoEn, titulo, bajada, ancla } = sobre
  return {
    valido: true,
    datos: {
      seccion,
      actualizadoEn,
      encabezado: { titulo, bajada: bajada || null, ancla },
      contenido: contenido.datos,
    },
  }
}
