import type { Metadata, ResolvingMetadata } from 'next'
import { notFound } from 'next/navigation'

import { conOpenGraphDelSitio } from '@/compartido/componentes/estructura/open-graph-del-sitio'
import { ListadoDelBlog } from '@/modulos/blog/componentes/listado-del-blog'
import { metadatosDeListado } from '@/modulos/blog/componentes/metadatos-del-blog'
import {
  listarPorCategoria,
  obtenerAccionesDelBlogVacio,
  obtenerPaginaDelBlog,
} from '@/modulos/blog/componentes/obtener-blog'
import { migasDelListado } from '@/modulos/blog/dominio/migas-del-blog'
import { leerNumeroDePagina } from '@/modulos/blog/dominio/paginacion'
import { rutaDeCategoria } from '@/modulos/blog/dominio/rutas-del-blog'

import type { PropsDeListadoConSlug } from '../../parametros-de-ruta'

// Prefijo del título de la pestaña y de Google («Categoría: Tributación»).
const PREFIJO_DEL_TITULO = 'Categoría'

async function leerRuta({ params, searchParams }: PropsDeListadoConSlug) {
  const [{ slug }, busqueda] = await Promise.all([params, searchParams])
  return { slug, pagina: leerNumeroDePagina(busqueda.pagina) }
}

export async function generateMetadata(
  props: PropsDeListadoConSlug,
  padre: ResolvingMetadata,
): Promise<Metadata> {
  const { slug, pagina } = await leerRuta(props)
  const resultado = pagina ? await listarPorCategoria(slug, pagina) : null
  if (!pagina || !resultado) return {}
  const { nombre } = resultado.categoria
  const rutaBase = rutaDeCategoria(resultado.categoria.slug)
  const metadatos = metadatosDeListado({
    titulo: `${PREFIJO_DEL_TITULO}: ${nombre}`,
    descripcion: null,
    rutaBase,
    pagina,
  })
  return conOpenGraphDelSitio(metadatos, await padre)
}

// /blog/categoria/<slug>: publicaciones publicadas de una categoría.
export default async function PaginaDeCategoria(props: PropsDeListadoConSlug) {
  const { slug, pagina } = await leerRuta(props)
  if (!pagina) notFound()
  const [textos, resultado, acciones] = await Promise.all([
    obtenerPaginaDelBlog(),
    listarPorCategoria(slug, pagina),
    obtenerAccionesDelBlogVacio(),
  ])
  if (!textos || !resultado) notFound()
  const { categoria, listado } = resultado
  return (
    <ListadoDelBlog
      titulo={categoria.nombre}
      migas={migasDelListado(textos.titulo, categoria.nombre)}
      introduccion={null}
      vacio={{ texto: textos.textoSinPublicaciones, acciones }}
      listado={listado}
      contexto={{ tipo: 'categoria', slug: categoria.slug }}
      rutaBase={rutaDeCategoria(categoria.slug)}
    />
  )
}
