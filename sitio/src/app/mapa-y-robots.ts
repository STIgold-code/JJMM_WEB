import type { MetadataRoute } from 'next'

import { urlAbsoluta } from '@/compartido/dominio/url-del-sitio'
import type { RutaDelMapa } from '@/modulos/blog/dominio/mapa-del-blog'

// Páginas públicas fuera del blog. Su contenido vive en globales del panel sin fecha útil
// para el sitemap, así que van sin `lastModified`. La guía de clientes ya no es pública: vive
// en el portal de clientes de SigeMype.
export const RUTAS_FIJAS_DEL_MAPA: readonly RutaDelMapa[] = [
  { ruta: '/', ultimaModificacion: null },
]

export function entradasDelMapa(origen: URL, rutas: readonly RutaDelMapa[]): MetadataRoute.Sitemap {
  return rutas.map(({ ruta, ultimaModificacion }) => ({
    url: urlAbsoluta(origen, ruta),
    ...(ultimaModificacion ? { lastModified: ultimaModificacion } : {}),
  }))
}

// Los paneles (el propio en /admin y el de Payload en /motor) y la API quedan fuera del índice,
// salvo los archivos de medios: las imágenes de las publicaciones se sirven desde
// /api/medios/file/. /panel sigue bloqueado: es la dirección anterior del panel (redirige a
// /admin) y guarda las imágenes estáticas de los paneles.
export function reglasDeRobots(origen: URL): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/api/medios/file/'],
        disallow: ['/admin', '/motor', '/panel', '/api'],
      },
    ],
    sitemap: urlAbsoluta(origen, '/sitemap.xml'),
  }
}
