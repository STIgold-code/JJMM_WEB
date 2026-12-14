import type { Categoria } from './publicacion'
import { RUTA_DEL_BLOG, rutaDeCategoria } from './rutas-del-blog'

// Migas visibles del blog. Usan el mismo título del blog (global `pagina-del-blog`) y las mismas
// rutas que el BreadcrumbList de `datos-estructurados-de-publicacion.ts`. Las comparten el sitio
// y las vistas previas del panel.

// Nombre de la primera miga si la global todavía no tiene título.
export const TITULO_DEL_BLOG_POR_DEFECTO = 'Blog'

export interface MigaVisible {
  nombre: string
  // `null`: la página actual; se dibuja sin enlace y con `aria-current="page"`.
  ruta: string | null
}

const migaDelBlog = (tituloDelBlog: string): MigaVisible => ({
  nombre: tituloDelBlog.trim() || TITULO_DEL_BLOG_POR_DEFECTO,
  ruta: RUTA_DEL_BLOG,
})

// Sobre el título de una publicación: Blog › Categoría. La publicación no se repite: es el h1.
export function migasDeLaPublicacion(
  tituloDelBlog: string,
  categoria: Categoria | null,
): MigaVisible[] {
  return [
    migaDelBlog(tituloDelBlog),
    ...(categoria ? [{ nombre: categoria.nombre, ruta: rutaDeCategoria(categoria.slug) }] : []),
  ]
}

// Sobre el título de una categoría o etiqueta: Blog › Nombre (la página actual).
export function migasDelListado(tituloDelBlog: string, nombre: string): MigaVisible[] {
  return [migaDelBlog(tituloDelBlog), { nombre, ruta: null }]
}

// Línea bajo el título de una categoría o etiqueta. Sin publicaciones no hay línea: el estado
// vacío ya lo dice.
export function textoDeCantidad(total: number): string | null {
  if (total <= 0) return null
  return total === 1 ? '1 publicación' : `${total} publicaciones`
}
