import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import { PHASE_PRODUCTION_BUILD, PHASE_PRODUCTION_SERVER } from 'next/constants'
import path from 'path'
import { fileURLToPath } from 'url'

// Rutas relativas sin alias: este archivo se carga antes de que existan los alias de tsconfig.
import {
  cabecerasDeIndexacion,
  leerDireccionOficial,
  redireccionesALaDireccionOficial,
} from './src/app/direccion-oficial'
import { REDIRECCIONES_DEL_PANEL } from './src/app/redirecciones-del-panel'
import { REDIRECCIONES_HEREDADAS } from './src/app/redirecciones-heredadas'
import { leerUrlDelSitio } from './src/compartido/dominio/url-del-sitio'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

// Next carga el .env antes de este archivo. En producción, sin una URL pública válida la
// compilación y el arranque fallan aquí con un mensaje claro, no con enlaces rotos después.
const FASES_DE_PRODUCCION = new Set([PHASE_PRODUCTION_BUILD, PHASE_PRODUCTION_SERVER])

// Archivos de `medios` servidos por Payload. Sus nombres no llevan hash (reemplazar el archivo
// puede conservar el nombre), así que no son `immutable`: una hora fresca y un día más
// sirviendo la copia mientras se renueva. Los lee cualquiera, por eso `public`. Las fuentes y
// el JavaScript van en `/_next/static` con hash y Next ya los sirve `immutable` por un año.
const CACHE_DE_MEDIOS = 'public, max-age=3600, stale-while-revalidate=86400'

const direccionOficial = () => leerDireccionOficial(process.env.NEXT_PUBLIC_SITE_URL)

const nextConfig: NextConfig = {
  images: {
    // AVIF primero (más liviano); WebP para los navegadores sin AVIF.
    formats: ['image/avif', 'image/webp'],
    // Anchos de pantalla × densidad para imágenes a todo el ancho (la portada): de un celular
    // (412 px × 1,75 en Lighthouse móvil ≈ 721 → 750) al escritorio de la v4 (contenido de
    // 73rem ≈ 1168 px; cortes en 46rem y 70rem). 2560 es para las pantallas de alta densidad
    // (un portátil de 1536 px a 125 % ya dibuja 1920 px reales y la portada, que además se
    // acerca, necesita más). Sin 3840: pesa varias veces más y casi nadie lo distingue.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2560],
    localPatterns: [
      {
        // Archivos de la colección `medios` (en disco o en Wasabi, siempre por esta ruta).
        pathname: '/api/medios/file/**',
      },
    ],
  },
  // El buscador del código de producto lee el catálogo con `fs` desde `src/` (no lo importa), así
  // que el rastreo de archivos no lo vería: se agrega a sus rutas por si la salida se empaqueta.
  outputFileTracingIncludes: {
    '/blog/herramientas/codigo-de-producto-sunat/**': [
      './src/modulos/codigo-de-producto/infraestructura/datos/*.tsv',
    ],
  },
  // Con la dirección provisional de Railway como oficial, además, todo el sitio pide no
  // indexarse (`direccion-oficial.ts`).
  async headers() {
    return [
      {
        source: '/api/medios/file/:archivo*',
        headers: [{ key: 'Cache-Control', value: CACHE_DE_MEDIOS }],
      },
      ...cabecerasDeIndexacion(direccionOficial()),
    ]
  },
  // Primero, con el dominio propio, la dirección de Railway lleva al dominio. Después, las URL
  // del sitio anterior que se conservan con 301 (S1) y la dirección anterior del panel propio
  // (/panel → /admin, temporal).
  async redirects() {
    return [
      ...redireccionesALaDireccionOficial(direccionOficial()),
      ...REDIRECCIONES_HEREDADAS,
      ...REDIRECCIONES_DEL_PANEL,
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default function configuracion(fase: string): NextConfig {
  if (FASES_DE_PRODUCCION.has(fase)) leerUrlDelSitio(process.env.NEXT_PUBLIC_SITE_URL)
  return withPayload(nextConfig, { devBundleServerPackages: false })
}
