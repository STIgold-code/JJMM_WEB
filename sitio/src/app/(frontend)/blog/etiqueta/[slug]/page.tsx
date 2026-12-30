import type { Metadata, ResolvingMetadata } from 'next'
import { notFound } from 'next/navigation'

import { conOpenGraphDelSitio } from '@/compartido/componentes/estructura/open-graph-del-sitio'
import { ListadoDelBlog } from '@/modulos/blog/componentes/listado-del-blog'
import { metadatosDeListado } from '@/modulos/blog/componentes/metadatos-del-blog'
import {
  listarPorEtiqueta,
  obtenerAccionesDelBlogVacio,
  obtenerPaginaDelBlog,
} from '@/modulos/blog/componentes/obtener-blog'
import { migasDelListado } from '@/modulos/blog/dominio/migas-del-blog'
import { leerNumeroDePagina } from '@/modulos/blog/dominio/paginacion'
import { rutaDeEtiqueta } from '@/modulos/blog/dominio/rutas-del-blog'

import type { PropsDeListadoConSlug } from '../../parametros-de-ruta'

// Prefijo del título de la pestaña y de Google («Etiqueta: SUNAT»).
const PREFIJO_DEL_TITULO = 'Etiqueta'

async function leerRuta({ params, searchParams }: PropsDeListadoConSlug) {
  const [{ slug }, busqueda] = await Promise.all([params, searchParams])
  return { slug, pagina: leerNumeroDePagina(busqueda.pagina) }
}

export async function generateMetadata(
  props: PropsDeListadoConSlug,
  padre: ResolvingMetadata,
): Promise<Metadata> {
  const { slug, pagina } = await leerRuta(props)
  const resultado = pagina ? await listarPorEtiqueta(slug, pagina) : null
  if (!pagina || !resultado) return {}
  const { nombre } = resultado.etiqueta
  const rutaBase = rutaDeEtiqueta(resultado.etiqueta.slug)
  const metadatos = metadatosDeListado({
    titulo: `${PREFIJO_DEL_TITULO}: ${nombre}`,
    descripcion: null,
    rutaBase,
    pagina,
  })
  return conOpenGraphDelSitio(metadatos, await padre)
}

// /blog/etiqueta/<slug>: publicaciones publicadas con una etiqueta.
export default async function PaginaDeEtiqueta(props: PropsDeListadoConSlug) {
  const { slug, pagina } = await leerRuta(props)
  if (!pagina) notFound()
  const [textos, resultado, acciones] = await Promise.all([
    obtenerPaginaDelBlog(),
    listarPorEtiqueta(slug, pagina),
    obtenerAccionesDelBlogVacio(),
  ])
  if (!textos || !resultado) notFound()
  const { etiqueta, listado } = resultado
  return (
    <ListadoDelBlog
      titulo={etiqueta.nombre}
      migas={migasDelListado(textos.titulo, etiqueta.nombre)}
      introduccion={null}
      vacio={{ texto: textos.textoSinPublicaciones, acciones }}
      listado={listado}
      contexto={{ tipo: 'etiqueta', slug: etiqueta.slug }}
      rutaBase={rutaDeEtiqueta(etiqueta.slug)}
    />
  )
}
