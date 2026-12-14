import type { Categoria, Etiqueta } from './publicacion'

// Reglas de presentación de los listados del blog que comparten el sitio y las vistas previas
// del panel.

// Qué listado se está viendo: /blog, una categoría o una etiqueta.
export type ContextoDeListado =
  { tipo: 'todas' } | { tipo: 'categoria'; slug: string } | { tipo: 'etiqueta'; slug: string }

export interface ClasificacionDeTarjeta {
  categoria: Categoria | null
  etiquetas: readonly Etiqueta[]
}

// En el listado de una categoría la tarjeta no repite la categoría (es el título de la página).
// En el de una etiqueta no repite esa etiqueta, que tendrían todas; las demás siguen.
export function clasificacionDeLaTarjeta(
  publicacion: ClasificacionDeTarjeta,
  contexto: ContextoDeListado,
): ClasificacionDeTarjeta {
  const { categoria, etiquetas } = publicacion
  if (contexto.tipo === 'categoria') return { categoria: null, etiquetas }
  if (contexto.tipo === 'etiqueta')
    return { categoria, etiquetas: etiquetas.filter(({ slug }) => slug !== contexto.slug) }
  return { categoria, etiquetas }
}

export interface AccionDelBlogVacio {
  clave: 'whatsapp' | 'guia'
  texto: string
  href: string
}

// Acciones del estado vacío, con datos que ya existen: el enlace de WhatsApp del sitio
// (`configuracion-del-sitio`; sin él, no hay botón) y la guía de clientes.
export function accionesDelBlogVacio(hrefDeWhatsApp: string | null): AccionDelBlogVacio[] {
  const guia: AccionDelBlogVacio = {
    clave: 'guia',
    texto: 'Ver la guía de clientes',
    href: '/guia',
  }
  if (!hrefDeWhatsApp) return [guia]
  return [{ clave: 'whatsapp', texto: 'Escríbenos por WhatsApp', href: hrefDeWhatsApp }, guia]
}

// Marca del estudio para la tarjeta sin imagen: un archivo de `public/panel/`, que ya sirve el
// sitio y existe aunque la base esté vacía. Decorativa (`alt=""`).
export const MARCA_SIN_IMAGEN = { src: '/panel/marca-jjmm.png', ancho: 217, alto: 84 } as const
