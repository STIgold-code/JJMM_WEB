import { cache } from 'react'

import { obtenerDatosDelSitio } from '@/compartido/componentes/estructura/datos-del-sitio'
import { obtenerPaginaDelBlog } from '@/modulos/blog/componentes/obtener-blog'

import { crearBuscarCodigos } from '../aplicacion/buscar-codigos'
import { crearDescribirCatalogo } from '../aplicacion/describir-catalogo'
import { crearExplorarCatalogo } from '../aplicacion/explorar-catalogo'
import { rutasDelMapaDelBuscador } from '../dominio/mapa-del-buscador'
import { repositorioCatalogoEnDisco } from '../infraestructura/catalogo-en-disco'

// Raíz de composición del buscador: cada caso de uso con el catálogo en disco. `cache` hace una
// sola llamada por petición aunque la página y sus metadatos pidan lo mismo.
export const buscarCodigos = cache(crearBuscarCodigos(repositorioCatalogoEnDisco))

export const explorarCatalogo = cache(crearExplorarCatalogo(repositorioCatalogoEnDisco))

export const describirCatalogo = cache(crearDescribirCatalogo(repositorioCatalogoEnDisco))

// Rutas del buscador para el sitemap: la raíz y cada nivel del catálogo.
export async function listarRutasDelBuscador(): Promise<string[]> {
  const catalogo = await repositorioCatalogoEnDisco.obtener()
  return rutasDelMapaDelBuscador(catalogo.niveles.keys())
}

export interface MarcoDelBuscador {
  // Enlace de WhatsApp de la configuración del sitio; sin celular, `null`.
  whatsapp: string | null
  nombreDelSitio: string | null
  tituloDelBlog: string
}

// Lo que el buscador toma del resto del sitio (las mismas lecturas en caché del layout y el blog).
export const obtenerMarcoDelBuscador = cache(async (): Promise<MarcoDelBuscador> => {
  const [sitio, blog] = await Promise.all([obtenerDatosDelSitio(), obtenerPaginaDelBlog()])
  return {
    whatsapp: sitio?.canales.whatsapp.href ?? null,
    nombreDelSitio: sitio?.marca.nombreComercial ?? null,
    tituloDelBlog: blog?.titulo ?? '',
  }
})
