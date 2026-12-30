// Destinos para compartir una publicación. Son direcciones públicas de cada red: se abren como
// un enlace común, sin cargar ningún script de terceros.

export const REDES_PARA_COMPARTIR = ['whatsapp', 'facebook', 'x', 'linkedin', 'correo'] as const

export type RedParaCompartir = (typeof REDES_PARA_COMPARTIR)[number]

export interface PublicacionParaCompartir {
  titulo: string
  // Dirección absoluta y canónica de la publicación.
  url: string
}

const e = encodeURIComponent

const DESTINOS: Record<RedParaCompartir, (publicacion: PublicacionParaCompartir) => string> = {
  whatsapp: ({ titulo, url }) => `https://wa.me/?text=${e(`${titulo} ${url}`)}`,
  // Facebook y LinkedIn solo admiten el enlace: título, extracto e imagen los leen del Open Graph.
  facebook: ({ url }) => `https://www.facebook.com/sharer/sharer.php?u=${e(url)}`,
  x: ({ titulo, url }) => `https://twitter.com/intent/tweet?text=${e(titulo)}&url=${e(url)}`,
  linkedin: ({ url }) => `https://www.linkedin.com/sharing/share-offsite/?url=${e(url)}`,
  correo: ({ titulo, url }) => `mailto:?subject=${e(titulo)}&body=${e(url)}`,
}

export const destinoParaCompartir = (
  red: RedParaCompartir,
  publicacion: PublicacionParaCompartir,
): string => DESTINOS[red](publicacion)

// El correo abre el programa de correo del visitante, no una página.
export const abreOtraPestana = (red: RedParaCompartir): boolean => red !== 'correo'
