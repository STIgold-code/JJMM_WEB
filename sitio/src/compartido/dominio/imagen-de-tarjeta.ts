import type { Imagen } from './imagen'

// Imagen de la tarjeta que arman WhatsApp, Facebook, X y LinkedIn al compartir una página.
// WhatsApp suele no mostrar imágenes pesadas, y las que sube el equipo pueden serlo: las de la
// biblioteca se piden al optimizador de Next a 1200 px de ancho (JPEG o PNG para un rastreador,
// que no anuncia WebP ni AVIF).

const ANCHO_DE_TARJETA = 1200
const CALIDAD = 75
// Única ruta que el optimizador acepta (`localPatterns` en `next.config.ts`).
const RUTA_DE_MEDIOS = '/api/medios/file/'

export interface ImagenDeTarjeta {
  url: string
  width: number
  height: number
  alt: string
}

export function imagenDeTarjeta({ url, alt, ancho, alto }: Imagen): ImagenDeTarjeta {
  if (!url.startsWith(RUTA_DE_MEDIOS)) return { url, width: ancho, height: alto, alt }
  // El optimizador reduce pero no agranda: una imagen angosta conserva su medida.
  const width = Math.min(ancho, ANCHO_DE_TARJETA)
  return {
    url: `/_next/image?url=${encodeURIComponent(url)}&w=${ANCHO_DE_TARJETA}&q=${CALIDAD}`,
    width,
    height: Math.round((alto * width) / ancho),
    alt,
  }
}
