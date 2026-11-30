import type { Rol } from '@/compartido/dominio/roles'

import { leerId } from './identificadores'
import type { FiltroConConteo } from './lista-de-mensajes'
import { RUTA_DEL_INICIO } from './rutas-del-panel'

// Publicaciones del blog en el panel. Filtro, búsqueda y página viven en la URL, como en los
// mensajes y las imágenes: un enlace o una recarga muestran lo mismo.
export const RUTA_DE_PUBLICACIONES = `${RUTA_DEL_INICIO}/publicaciones`
export const RUTA_DE_NUEVA_PUBLICACION = `${RUTA_DE_PUBLICACIONES}/nueva`
export const RUTA_DE_CATEGORIAS_Y_ETIQUETAS = `${RUTA_DE_PUBLICACIONES}/categorias-y-etiquetas`

export const rutaDeLaPublicacion = (id: number): string => `${RUTA_DE_PUBLICACIONES}/${id}`

export const PUBLICACIONES_POR_PAGINA = 20
const LARGO_MAXIMO_DE_BUSQUEDA = 100

export const FILTROS_DE_PUBLICACIONES = ['todas', 'publicada', 'borrador'] as const
export type FiltroDePublicaciones = (typeof FILTROS_DE_PUBLICACIONES)[number]
const FILTRO_PREDETERMINADO: FiltroDePublicaciones = 'todas'

export interface ConsultaDePublicaciones {
  filtro: FiltroDePublicaciones
  busqueda: string
  pagina: number
}

type ParametrosDeLaUrl = Readonly<Record<string, string | string[] | undefined>>

const esFiltro = (valor: unknown): valor is FiltroDePublicaciones =>
  FILTROS_DE_PUBLICACIONES.some((filtro) => filtro === valor)

const primero = (valor: string | string[] | undefined): string =>
  (Array.isArray(valor) ? valor[0] : valor) ?? ''

export function leerConsultaDePublicaciones(
  parametros: ParametrosDeLaUrl,
): ConsultaDePublicaciones {
  const filtro = primero(parametros.filtro)
  return {
    filtro: esFiltro(filtro) ? filtro : FILTRO_PREDETERMINADO,
    busqueda: primero(parametros.q).trim().slice(0, LARGO_MAXIMO_DE_BUSQUEDA),
    pagina: leerId(primero(parametros.pagina)) ?? 1,
  }
}

// Arma la URL con solo lo que difiere de lo predeterminado.
export function rutaDePublicaciones(consulta: Partial<ConsultaDePublicaciones>): string {
  const parametros = new URLSearchParams()
  if (consulta.filtro && consulta.filtro !== FILTRO_PREDETERMINADO)
    parametros.set('filtro', consulta.filtro)
  if (consulta.busqueda) parametros.set('q', consulta.busqueda)
  if (consulta.pagina && consulta.pagina > 1) parametros.set('pagina', String(consulta.pagina))
  const texto = parametros.toString()
  return texto ? `${RUTA_DE_PUBLICACIONES}?${texto}` : RUTA_DE_PUBLICACIONES
}

export type FiltroDePublicacionesConConteo = Omit<FiltroConConteo, 'filtro'> & {
  valor: FiltroDePublicaciones
}

export function filtrosDePublicaciones(conteos: {
  publicadas: number
  borradores: number
}): FiltroDePublicacionesConConteo[] {
  return [
    { valor: 'todas', texto: 'Todas', cantidad: conteos.publicadas + conteos.borradores },
    { valor: 'publicada', texto: 'Publicadas', cantidad: conteos.publicadas },
    { valor: 'borrador', texto: 'Borradores', cantidad: conteos.borradores },
  ]
}

const VACIO_POR_FILTRO: Readonly<Record<FiltroDePublicaciones, string>> = {
  todas: 'No hay publicaciones.',
  publicada: 'Aún no publicas ningún artículo.',
  borrador: 'No tienes borradores pendientes.',
}

export function textoDeListaSinPublicaciones(
  filtro: FiltroDePublicaciones,
  busqueda: string,
): string {
  if (busqueda) return `Nada coincide con «${busqueda}». Prueba con otra palabra.`
  return VACIO_POR_FILTRO[filtro]
}

// Un editor guarda y publica (L14); solo el administrador elimina, como en el resto del panel.
// La colección deja borrar al equipo: esta regla decide si se muestra el botón y la acción lo
// rechaza antes de llegar a Payload.
export function puedeEliminarPublicaciones(rol: Rol): boolean {
  return rol === 'administrador'
}
