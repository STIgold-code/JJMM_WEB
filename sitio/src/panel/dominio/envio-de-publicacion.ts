import { leerFechaYHora } from './fecha-y-hora-en-lima'
import { esObjeto } from './formularios'
import type { FormularioDePublicacion } from './formulario-de-publicacion'
import { leerTexto } from './lectura-de-formularios'
import { leerId } from './identificadores'
import { leerMarcaDeTiempo } from './version-de-global'

// Lo que el navegador manda al guardar una publicación y cómo lo lee el servidor (`unknown`):
// cualquier forma inesperada (un id que no es id, un texto que no es texto) rechaza el envío
// entero, nunca se adivina.
export interface EnvioDePublicacion {
  titulo: string
  slug: string
  extracto: string
  imagen: number | null
  categoria: number | null
  etiquetas: number[]
  fecha: string
  seoTitulo: string
  seoDescripcion: string
  // `null`: el contenido guardado no es editable en el panel y se deja tal cual.
  contenido: unknown
  // `updatedAt` de la versión que se cargó (`null` en una publicación nueva).
  actualizadoEn: string | null
}

export interface ErroresDePublicacion {
  general?: string
  titulo?: string
  slug?: string
  extracto?: string
  imagen?: string
  categoria?: string
  etiquetas?: string
  fecha?: string
  seoTitulo?: string
  seoDescripcion?: string
  contenido?: string
}

export const MAXIMO_DE_ETIQUETAS = 20

export const ERROR_CONTENIDO_NO_SOPORTADO =
  'El contenido tiene algo que el editor no admite. Recarga la página e inténtalo de nuevo.'
export const ERROR_CONTENIDO_GRANDE =
  'El contenido es demasiado largo. Divídelo en dos publicaciones.'

export function envioDelFormulario(
  formulario: FormularioDePublicacion,
  actualizadoEn: string | null,
): EnvioDePublicacion {
  const { slugManual: _manual, imagen, ...resto } = formulario
  return { ...resto, imagen: imagen?.id ?? null, actualizadoEn }
}

// Lo leído del envío, con los textos recortados. `fecha` nula = no es una fecha válida (error del
// campo, no del formulario).
export interface Leido extends Omit<EnvioDePublicacion, 'fecha' | 'contenido'> {
  fecha: string | null
  contenido: Record<string, unknown> | null
}

const idONulo = (valor: unknown): number | null | undefined =>
  valor === null ? null : (leerId(valor) ?? undefined)

function leerEtiquetas(valor: unknown): number[] | null {
  if (!Array.isArray(valor) || valor.length > MAXIMO_DE_ETIQUETAS) return null
  const ids = valor.map(leerId)
  if (!ids.every((id): id is number => id !== null)) return null
  return new Set(ids).size === ids.length ? ids : null
}

function leerTextos(entrada: Record<string, unknown>) {
  const titulo = leerTexto(entrada.titulo)
  const slug = leerTexto(entrada.slug)
  const extracto = leerTexto(entrada.extracto)
  const seoTitulo = leerTexto(entrada.seoTitulo)
  const seoDescripcion = leerTexto(entrada.seoDescripcion)
  if (titulo === null || slug === null || extracto === null) return null
  if (seoTitulo === null || seoDescripcion === null) return null
  return { titulo, slug, extracto, seoTitulo, seoDescripcion }
}

function leerReferencias(entrada: Record<string, unknown>) {
  const imagen = idONulo(entrada.imagen)
  const categoria = idONulo(entrada.categoria)
  const etiquetas = leerEtiquetas(entrada.etiquetas)
  if (imagen === undefined || categoria === undefined || etiquetas === null) return null
  return { imagen, categoria, etiquetas }
}

function leerContenido(valor: unknown): Record<string, unknown> | null | undefined {
  if (valor === null) return null
  return esObjeto(valor) ? valor : undefined
}

function leerVersion(valor: unknown): string | null | undefined {
  return valor === null ? null : (leerMarcaDeTiempo(valor) ?? undefined)
}

export function leerEnvio(entrada: unknown): Leido | null {
  if (!esObjeto(entrada)) return null
  const textos = leerTextos(entrada)
  const referencias = leerReferencias(entrada)
  const contenido = leerContenido(entrada.contenido)
  const actualizadoEn = leerVersion(entrada.actualizadoEn)
  if (!textos || !referencias || contenido === undefined || actualizadoEn === undefined) return null
  const fecha = typeof entrada.fecha === 'string' ? leerFechaYHora(entrada.fecha) : undefined
  if (fecha === undefined) return null
  return { ...textos, ...referencias, contenido, actualizadoEn, fecha }
}
