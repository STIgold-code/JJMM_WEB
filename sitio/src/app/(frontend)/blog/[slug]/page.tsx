import type { Metadata, ResolvingMetadata } from 'next'
import { notFound } from 'next/navigation'

import { conOpenGraphDelSitio } from '@/compartido/componentes/estructura/open-graph-del-sitio'
import { urlDelSitio } from '@/compartido/infraestructura/url-del-sitio-configurada'
import { ArticuloDePublicacion } from '@/modulos/blog/componentes/articulo-de-publicacion'
import { metadatosDePublicacion } from '@/modulos/blog/componentes/metadatos-del-blog'
import { obtenerPaginaDelBlog, obtenerPublicacion } from '@/modulos/blog/componentes/obtener-blog'
import { PublicacionesSimilares } from '@/modulos/blog/componentes/publicaciones-similares'
import { migasDeLaPublicacion } from '@/modulos/blog/dominio/migas-del-blog'
import { rutaDePublicacion } from '@/modulos/blog/dominio/rutas-del-blog'

import type { PropsConSlug } from '../parametros-de-ruta'
import { ContenidoEnriquecido } from './contenido-enriquecido'
import { DatosEstructuradosDePublicacion } from './datos-estructurados-de-publicacion'

export async function generateMetadata(
  { params }: PropsConSlug,
  padre: ResolvingMetadata,
): Promise<Metadata> {
  const resultado = await obtenerPublicacion((await params).slug)
  if (!resultado) return {}
  return conOpenGraphDelSitio(metadatosDePublicacion(resultado.publicacion), await padre)
}

// /blog/<slug>: detalle de una publicación publicada. Un borrador o un slug desconocido da 404.
export default async function PaginaDePublicacion({ params }: PropsConSlug) {
  const { slug } = await params
  // La página del blog ya la lee el JSON-LD (en caché): las migas usan el mismo título.
  const [resultado, textos] = await Promise.all([obtenerPublicacion(slug), obtenerPaginaDelBlog()])
  if (!resultado) notFound()
  const { publicacion, similares } = resultado
  return (
    <>
      <DatosEstructuradosDePublicacion publicacion={publicacion} />
      <ArticuloDePublicacion
        titulo={publicacion.titulo}
        extracto={publicacion.extracto}
        imagen={publicacion.imagen}
        migas={migasDeLaPublicacion(textos?.titulo ?? '', publicacion.categoria)}
        etiquetas={publicacion.etiquetas}
        fechaDePublicacion={publicacion.fechaDePublicacion}
        urlParaCompartir={new URL(rutaDePublicacion(publicacion.slug), urlDelSitio()).href}
      >
        <ContenidoEnriquecido contenido={publicacion.contenido} />
      </ArticuloDePublicacion>
      <PublicacionesSimilares publicaciones={similares} />
    </>
  )
}
