import type { AnclaDelInicio } from '../dominio/anclas-del-inicio'
import { ERROR_IMAGEN_INEXISTENTE } from '../dominio/errores-del-carrusel'
import {
  AVISO_DEL_MENU,
  ERROR_DATOS_DEL_MENU,
  ERROR_MENU_CAMBIADO,
} from '../dominio/menu-del-sitio'
import {
  ERROR_DE_ETIQUETA,
  type ErroresDelItem,
  type ErroresDelMenu,
  type MenuValidado,
  validarMenuDelSitio,
} from '../dominio/validacion-del-menu-del-sitio'
import {
  type EstadoDelGuardadoDeGlobal,
  estadoDeLaGlobal,
  type ResultadoDeGlobal,
} from './escritura-de-globales'

// Guardar «Menú del sitio» (global `navegacion`): la lista entera, en orden. Las secciones del
// inicio se validan contra las anclas que la página de inicio tiene hoy (se leen en el servidor,
// nunca del navegador) y las imágenes tienen que existir y ser imágenes.
export interface RepositorioDeEscrituraDelMenu {
  leerAnclas(): Promise<AnclaDelInicio[]>
  // Las imágenes de `ids` que existen y la cuenta puede leer.
  imagenesExistentes(ids: readonly number[]): Promise<ReadonlySet<number>>
  actualizar(menu: MenuValidado): Promise<ResultadoDeGlobal>
}

export type EstadoDelGuardadoDelMenu = EstadoDelGuardadoDeGlobal<ErroresDelMenu>

// Payload nombra los campos rechazados `items.<posición>.<campo>`.
const ITEM = /^items\.(\d+)\.(\w+)$/

const IMAGEN_INEXISTENTE: ErroresDelItem = { imagen: ERROR_IMAGEN_INEXISTENTE }
const MENSAJES: Readonly<Record<string, ErroresDelItem>> = {
  etiqueta: { etiqueta: ERROR_DE_ETIQUETA },
  imagen: IMAGEN_INEXISTENTE,
}

// Cada ruta rechazada, a su ítem (un ítem con varios errores los junta).
function erroresDeCampos(campos: readonly string[]): ErroresDelMenu | null {
  const item: Record<number, ErroresDelItem> = {}
  for (const campo of campos) {
    const [, posicion, nombre] = ITEM.exec(campo) ?? []
    if (!posicion || !nombre) continue
    const error = MENSAJES[nombre] ?? { destino: 'Revisa a dónde lleva este ítem.' }
    item[Number(posicion)] = { ...item[Number(posicion)], ...error }
  }
  return Object.keys(item).length > 0 ? { item } : null
}

const TEXTOS = {
  aviso: AVISO_DEL_MENU,
  desactualizada: { general: ERROR_MENU_CAMBIADO, desactualizada: true },
  invalido: ERROR_DATOS_DEL_MENU,
  erroresDeCampos,
} as const

function erroresDeImagenes(menu: MenuValidado, existentes: ReadonlySet<number>) {
  const item: Record<number, ErroresDelItem> = {}
  menu.items.forEach(({ imagen }, posicion) => {
    if (imagen !== null && !existentes.has(imagen)) item[posicion] = IMAGEN_INEXISTENTE
  })
  return Object.keys(item).length > 0 ? { item } : null
}

export async function guardarMenuDelSitio(
  repositorio: RepositorioDeEscrituraDelMenu,
  formulario: unknown,
): Promise<EstadoDelGuardadoDelMenu> {
  const validacion = validarMenuDelSitio(formulario, await repositorio.leerAnclas())
  if (!validacion.valido) return { estado: 'invalido', errores: validacion.errores }
  const menu = validacion.datos
  const ids = menu.items.flatMap(({ imagen }) => (imagen === null ? [] : [imagen]))
  const existentes = await repositorio.imagenesExistentes(ids)
  const faltantes = erroresDeImagenes(menu, existentes)
  if (faltantes) return { estado: 'invalido', errores: faltantes }
  return estadoDeLaGlobal<ErroresDelMenu>(await repositorio.actualizar(menu), TEXTOS)
}
