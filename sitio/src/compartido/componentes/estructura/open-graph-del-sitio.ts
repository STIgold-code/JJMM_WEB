import type { Metadata } from 'next'

type OpenGraph = NonNullable<Metadata['openGraph']>

// Lo que el layout ya resolvió y una página pierde al definir su propio `openGraph`.
interface MetadatosDelLayout {
  openGraph: Pick<OpenGraph, 'siteName' | 'locale' | 'images'> | null
}

// Next reemplaza entero el `openGraph` del layout cuando la página define el suyo: sin esto, una
// página compartida sale sin el nombre del sitio y, si no tiene imagen propia, sin imagen. Se
// llama desde `generateMetadata` con su segundo parámetro (`await padre`).
export function conOpenGraphDelSitio(metadatos: Metadata, { openGraph }: MetadatosDelLayout) {
  if (!openGraph) return metadatos
  const propio = metadatos.openGraph ?? {}
  const { siteName, locale } = openGraph
  const images = propio.images ?? openGraph.images
  return { ...metadatos, openGraph: { siteName, locale, ...propio, images } } satisfies Metadata
}
