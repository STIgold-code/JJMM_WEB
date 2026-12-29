import {
  TIPOS_DE_DESTINO,
  type TipoDeDestino,
  validarDestino,
} from '@/compartido/dominio/destino-de-enlace'

import type { AnclaDelInicio } from './anclas-del-inicio'
import { ERROR_DE_FORMULARIO, esObjeto } from './formularios'
import { leerTexto, soloConError, textoDemasiadoLargo } from './lectura-de-formularios'
import { leerId } from './identificadores'
import { destinoRoto } from './menu-del-sitio'
import { leerVersionDeGlobal } from './version-de-global'

// Validación en el servidor del menú del sitio (`unknown`): `{ actualizadoEn, items }`, la lista
// entera en orden. Aplica las reglas de la global `navegacion` (etiqueta obligatoria, destino según
// su tipo con `validarDestino`) y una más: una sección del inicio tiene que existir, así el menú
// nunca enlaza a un ancla rota. Un menú vacío se acepta: la cabecera se dibuja sin enlaces.
export interface ItemValidado {
  id: string | null
  etiqueta: string
  tipo: TipoDeDestino
  destino: string
  nuevaPestana: boolean
  imagen: number | null
}

export interface MenuValidado {
  actualizadoEn: string | null
  items: ItemValidado[]
}

export interface ErroresDelItem {
  etiqueta?: string
  destino?: string
  imagen?: string
}

export interface ErroresDelMenu {
  general?: string
  // El error de cada ítem, por su posición en la lista enviada.
  item?: Record<number, ErroresDelItem>
  // Otra persona guardó el menú mientras tanto: hay que recargar la página.
  desactualizada?: true
}

export type ValidacionDelMenu =
  { valido: true; datos: MenuValidado } | { valido: false; errores: ErroresDelMenu }

export const MAXIMO_DE_ITEMS = 20
export const LARGO_MAXIMO_DE_ETIQUETA = 60
const LARGO_MAXIMO_DE_DESTINO = 500
const LARGO_MAXIMO_DE_ID = 64

export const ERROR_DE_ETIQUETA = 'Escribe el texto del enlace.'
export const ERROR_DE_SECCION_INEXISTENTE =
  'Ninguna sección del inicio tiene esa ancla. Elige una de la lista.'

const esTipo = (valor: unknown): valor is TipoDeDestino =>
  TIPOS_DE_DESTINO.some((tipo) => tipo === valor)

function leerIdDeFila(valor: unknown): string | null | undefined {
  if (valor === null) return null
  return typeof valor === 'string' && valor.length <= LARGO_MAXIMO_DE_ID ? valor : undefined
}

function leerItem(valor: unknown): ItemValidado | null {
  if (!esObjeto(valor)) return null
  const id = leerIdDeFila(valor.id)
  const etiqueta = leerTexto(valor.etiqueta)
  const destino = leerTexto(valor.destino)
  const imagen = valor.imagen === null ? null : leerId(valor.imagen)
  const { tipo, nuevaPestana } = valor
  if (id === undefined || etiqueta === null || destino === null || !esTipo(tipo)) return null
  if (typeof nuevaPestana !== 'boolean' || (valor.imagen !== null && imagen === null)) return null
  return { id, etiqueta, tipo, destino, nuevaPestana, imagen }
}

function leerMenu(entrada: unknown): MenuValidado | null {
  if (!esObjeto(entrada) || !Array.isArray(entrada.items)) return null
  const actualizadoEn = leerVersionDeGlobal(entrada.actualizadoEn)
  const items = entrada.items.map(leerItem)
  if (actualizadoEn === undefined) return null
  if (!items.every((item) => item !== null)) return null
  // Dos ítems con el mismo id copiarían la misma fila guardada: solo llega con una petición armada.
  const ids = items.map((item) => item.id).filter((id) => id !== null)
  return new Set(ids).size === ids.length ? { actualizadoEn, items } : null
}

function errorDeLaEtiqueta(etiqueta: string): string | null {
  if (etiqueta === '') return ERROR_DE_ETIQUETA
  return etiqueta.length > LARGO_MAXIMO_DE_ETIQUETA
    ? textoDemasiadoLargo(LARGO_MAXIMO_DE_ETIQUETA)
    : null
}

function errorDelDestino(
  item: Pick<ItemValidado, 'tipo' | 'destino'>,
  anclas: readonly AnclaDelInicio[],
): string | null {
  if (item.destino.length > LARGO_MAXIMO_DE_DESTINO)
    return textoDemasiadoLargo(LARGO_MAXIMO_DE_DESTINO)
  const formato = validarDestino(item.tipo, item.destino)
  if (formato) return formato
  return destinoRoto(item, anclas) ? ERROR_DE_SECCION_INEXISTENTE : null
}

// Las reglas de un ítem; el panel lateral las usa antes de «Listo» y el servidor, al guardar.
export function erroresDelItem(
  item: Pick<ItemValidado, 'etiqueta' | 'tipo' | 'destino'>,
  anclas: readonly AnclaDelInicio[],
): ErroresDelItem {
  const limpio = { ...item, etiqueta: item.etiqueta.trim(), destino: item.destino.trim() }
  return soloConError({
    etiqueta: errorDeLaEtiqueta(limpio.etiqueta),
    destino: errorDelDestino(limpio, anclas),
  })
}

export function validarMenuDelSitio(
  entrada: unknown,
  anclas: readonly AnclaDelInicio[],
): ValidacionDelMenu {
  // Se cuenta antes de leer: una lista desmedida no se recorre.
  if (esObjeto(entrada) && Array.isArray(entrada.items) && entrada.items.length > MAXIMO_DE_ITEMS)
    return {
      valido: false,
      errores: { general: `El menú puede tener hasta ${MAXIMO_DE_ITEMS} ítems.` },
    }
  const menu = leerMenu(entrada)
  if (!menu) return { valido: false, errores: { general: ERROR_DE_FORMULARIO } }
  const item: Record<number, ErroresDelItem> = {}
  menu.items.forEach((actual, posicion) => {
    const errores = erroresDelItem(actual, anclas)
    if (Object.keys(errores).length > 0) item[posicion] = errores
  })
  if (Object.keys(item).length > 0) return { valido: false, errores: { item } }
  return { valido: true, datos: menu }
}
