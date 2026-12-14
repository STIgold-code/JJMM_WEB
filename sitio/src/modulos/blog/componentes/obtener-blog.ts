import { cache } from 'react'

import { obtenerDatosDelSitio } from '@/compartido/componentes/estructura/datos-del-sitio'

import { crearListarPorCategoria, crearListarPorEtiqueta } from '../aplicacion/listar-por-taxonomia'
import { crearListarPublicaciones } from '../aplicacion/listar-publicaciones'
import { crearListarRutasDelMapa } from '../aplicacion/listar-rutas-del-mapa'
import { crearObtenerPaginaDelBlog } from '../aplicacion/obtener-pagina-del-blog'
import { crearObtenerPublicacion } from '../aplicacion/obtener-publicacion'
import { accionesDelBlogVacio } from '../dominio/presentacion-del-listado'
import { repositorioMapaDelBlogPayload } from '../infraestructura/repositorio-mapa-del-blog-payload'
import { repositorioPaginaDelBlogPayload } from '../infraestructura/repositorio-pagina-del-blog-payload'
import { repositorioPublicacionesPayload } from '../infraestructura/repositorio-publicaciones-payload'
import { repositorioTaxonomiasPayload } from '../infraestructura/repositorio-taxonomias-payload'

// Raíz de composición del blog: cada caso de uso con su adaptador de Payload. `cache` hace
// una sola lectura por petición aunque la página y sus metadatos pidan lo mismo.
export const obtenerPaginaDelBlog = cache(
  crearObtenerPaginaDelBlog(repositorioPaginaDelBlogPayload),
)

export const listarPublicaciones = cache(crearListarPublicaciones(repositorioPublicacionesPayload))

export const obtenerPublicacion = cache(crearObtenerPublicacion(repositorioPublicacionesPayload))

export const listarPorCategoria = cache(
  crearListarPorCategoria(repositorioPublicacionesPayload, repositorioTaxonomiasPayload),
)

export const listarRutasDelMapa = cache(crearListarRutasDelMapa(repositorioMapaDelBlogPayload))

export const listarPorEtiqueta = cache(
  crearListarPorEtiqueta(repositorioPublicacionesPayload, repositorioTaxonomiasPayload),
)

// Acciones del listado vacío con el WhatsApp del sitio (`configuracion-del-sitio`, la misma
// lectura en caché del layout). Sin configuración no hay botón de WhatsApp.
export const obtenerAccionesDelBlogVacio = cache(async () => {
  const sitio = await obtenerDatosDelSitio()
  return accionesDelBlogVacio(sitio?.canales.whatsapp.href ?? null)
})
