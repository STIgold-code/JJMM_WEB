import type { Rol } from '@/compartido/dominio/roles'
import { esSlugValido, generarSlug } from '@/compartido/dominio/slug'
import { rutaDeCategoria, rutaDeEtiqueta } from '@/modulos/blog/dominio/rutas-del-blog'

import { normalizarParaBuscar } from './busqueda'
import { ERROR_DE_FORMULARIO, esObjeto } from './formularios'
import {
  LARGO_MAXIMO_CORTO,
  leerTexto,
  soloConError,
  textoDemasiadoLargo,
} from './lectura-de-formularios'

// Categorías y etiquetas del blog. Cada una tiene su página pública (/blog/categoria/… y
// /blog/etiqueta/…); las redirecciones 301 solo cubren las direcciones del sitio anterior, así que
// cambiar una dirección deja sin destino los enlaces que se compartieron.
export type TipoDeTaxonomia = 'categoria' | 'etiqueta'

// Colores de la colección `etiquetas` (lista cerrada con contraste AA en el sitio).
export const COLORES_DE_ETIQUETA = ['azul', 'verde', 'rojo', 'amarillo', 'morado', 'gris'] as const
export type ColorDeEtiqueta = (typeof COLORES_DE_ETIQUETA)[number]
export const NOMBRES_DE_COLOR: Readonly<Record<ColorDeEtiqueta, string>> = {
  azul: 'Azul',
  verde: 'Verde',
  rojo: 'Rojo',
  amarillo: 'Amarillo',
  morado: 'Morado',
  gris: 'Gris',
}
export const esColorDeEtiqueta = (valor: unknown): valor is ColorDeEtiqueta =>
  COLORES_DE_ETIQUETA.some((color) => color === valor)

export interface CategoriaDelPanel {
  id: number
  nombre: string
  slug: string
}

export interface EtiquetaDelPanel extends CategoriaDelPanel {
  color: ColorDeEtiqueta
}

export const rutaPublica = (tipo: TipoDeTaxonomia, slug: string): string =>
  tipo === 'categoria' ? rutaDeCategoria(slug) : rutaDeEtiqueta(slug)

// Solo el administrador elimina, como en el resto del panel.
export const puedeEliminarTaxonomias = (rol: Rol): boolean => rol === 'administrador'

// Una categoría en uso no se borra: la relación es obligatoria y la base la dejaría vacía
// (`ON DELETE SET NULL`) en cada publicación que la usa.
export function motivoParaNoEliminarCategoria(publicaciones: number): string | null {
  if (publicaciones === 0) return null
  const cuantas =
    publicaciones === 1 ? '1 publicación la usa' : `${publicaciones} publicaciones la usan`
  return `No se puede eliminar: ${cuantas}. Cada publicación necesita una categoría; cámbialas antes.`
}

export const textoDePublicaciones = (cantidad: number): string =>
  cantidad === 1 ? '1 publicación' : `${cantidad} publicaciones`

// Un nombre igual a otro (sin tildes ni mayúsculas) es la misma categoría o etiqueta.
export const mismoNombre = (a: string, b: string): boolean =>
  normalizarParaBuscar(a) === normalizarParaBuscar(b)

export interface TaxonomiaValidada {
  nombre: string
  slug: string
  color: ColorDeEtiqueta
}

export interface ErroresDeTaxonomia {
  general?: string
  nombre?: string
  slug?: string
  color?: string
}

function errorDelNombre(nombre: string): string | null {
  if (nombre === '') return 'Escribe el nombre.'
  return nombre.length > LARGO_MAXIMO_CORTO ? textoDemasiadoLargo(LARGO_MAXIMO_CORTO) : null
}

const errorDelSlug = (slug: string): string | null =>
  esSlugValido(slug) && slug.length <= LARGO_MAXIMO_CORTO
    ? null
    : 'Usa solo minúsculas, números y guiones. Por ejemplo «tributacion».'

// Formulario de una categoría o etiqueta (`unknown`). Sin dirección escrita, sale del nombre.
// Una categoría no tiene color: se ignora lo que llegue.
export function validarTaxonomia(
  tipo: TipoDeTaxonomia,
  entrada: unknown,
): { valido: true; datos: TaxonomiaValidada } | { valido: false; errores: ErroresDeTaxonomia } {
  const invalido = { valido: false, errores: { general: ERROR_DE_FORMULARIO } } as const
  if (!esObjeto(entrada)) return invalido
  const nombre = leerTexto(entrada.nombre)
  const slugEscrito = leerTexto(entrada.slug ?? '')
  const color = tipo === 'etiqueta' ? entrada.color : 'azul'
  if (nombre === null || slugEscrito === null || !esColorDeEtiqueta(color)) return invalido
  const slug = slugEscrito || generarSlug(nombre)
  const errores = soloConError({ nombre: errorDelNombre(nombre), slug: errorDelSlug(slug) })
  if (Object.keys(errores).length > 0) return { valido: false, errores }
  return { valido: true, datos: { nombre, slug, color } }
}
