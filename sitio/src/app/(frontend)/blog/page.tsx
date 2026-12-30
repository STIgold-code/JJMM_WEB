import type { Metadata, ResolvingMetadata } from 'next'
import { notFound } from 'next/navigation'

import { conOpenGraphDelSitio } from '@/compartido/componentes/estructura/open-graph-del-sitio'
import { ListadoDelBlog } from '@/modulos/blog/componentes/listado-del-blog'
import { metadatosDelBlog } from '@/modulos/blog/componentes/metadatos-del-blog'
import {
  listarPublicaciones,
  obtenerAccionesDelBlogVacio,
  obtenerPaginaDelBlog,
} from '@/modulos/blog/componentes/obtener-blog'
import { AccesoAlBuscador } from '@/modulos/codigo-de-producto/componentes/acceso-al-buscador'
import { leerNumeroDePagina } from '@/modulos/blog/dominio/paginacion'
import type { ContextoDeListado } from '@/modulos/blog/dominio/presentacion-del-listado'
import { RUTA_DEL_BLOG } from '@/modulos/blog/dominio/rutas-del-blog'

import type { PropsDeListado } from './parametros-de-ruta'

const TODAS: ContextoDeListado = { tipo: 'todas' }

export async function generateMetadata(
  { searchParams }: PropsDeListado,
  padre: ResolvingMetadata,
): Promise<Metadata> {
  const pagina = leerNumeroDePagina((await searchParams).pagina)
  const textos = await obtenerPaginaDelBlog()
  if (!pagina || !textos) return {}
  return conOpenGraphDelSitio(metadatosDelBlog(textos, pagina), await padre)
}

// /blog: publicaciones publicadas, las más recientes primero, nueve por página (?pagina=N).
export default async function PaginaDelBlog({ searchParams }: PropsDeListado) {
  const pagina = leerNumeroDePagina((await searchParams).pagina)
  if (!pagina) notFound()
  const [textos, listado, acciones] = await Promise.all([
    obtenerPaginaDelBlog(),
    listarPublicaciones(TODAS, pagina),
    obtenerAccionesDelBlogVacio(),
  ])
  if (!textos || !listado) notFound()
  return (
    <ListadoDelBlog
      titulo={textos.titulo}
      introduccion={textos.introduccion}
      destacado={<AccesoAlBuscador />}
      vacio={{ texto: textos.textoSinPublicaciones, acciones }}
      listado={listado}
      contexto={TODAS}
      rutaBase={RUTA_DEL_BLOG}
    />
  )
}
