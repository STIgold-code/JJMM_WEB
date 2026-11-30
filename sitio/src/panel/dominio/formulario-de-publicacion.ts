import { generarSlug } from '@/compartido/dominio/slug'
import { rutaDePublicacion } from '@/modulos/blog/dominio/rutas-del-blog'

import type { ImagenElegida } from './selector-de-imagen'

// Formulario de una publicación en el panel. `contenido` es el estado de Lexical que produce el
// editor; `null` cuando lo guardado no es editable aquí (el servidor lo deja tal cual).
export interface FormularioDePublicacion {
  titulo: string
  // `slugManual`: la dirección se cambió a mano y ya no sigue al título.
  slug: string
  slugManual: boolean
  extracto: string
  imagen: ImagenElegida | null
  categoria: number | null
  etiquetas: number[]
  // Día y hora de Lima (AAAA-MM-DDTHH:MM).
  fecha: string
  seoTitulo: string
  seoDescripcion: string
  contenido: unknown
}

export const LARGO_DEL_EXTRACTO = 300
export const LARGO_DE_LA_DESCRIPCION_SEO = 160

// La dirección sale del título (con la regla de los slugs del sitio) hasta que se cambia a mano.
export function conTitulo(formulario: FormularioDePublicacion, titulo: string) {
  if (formulario.slugManual) return { ...formulario, titulo }
  return { ...formulario, titulo, slug: generarSlug(titulo) }
}

export function conSlugManual(formulario: FormularioDePublicacion, slug: string) {
  return { ...formulario, slug, slugManual: true }
}

// Cambiar la dirección de algo que ya está en el blog rompe los enlaces que se compartieron: la
// URL anterior deja de existir (las redirecciones 301 solo cubren las del sitio anterior).
export function avisoDeCambioDeSlug(
  publicada: boolean,
  slugGuardado: string | null,
  slug: string,
): string | null {
  if (!publicada || slugGuardado === null || slug === slugGuardado) return null
  return `Ya está publicada: si cambias la dirección, ${rutaDePublicacion(slugGuardado)} deja de funcionar y los enlaces que compartiste dejan de llevar aquí.`
}

// Lo que se compara para saber si hay cambios: los textos sin espacios a los lados, la imagen por
// su id y el contenido por su JSON.
function huella(formulario: FormularioDePublicacion): string {
  const { imagen, contenido, slugManual: _manual, ...textos } = formulario
  return JSON.stringify({
    ...Object.fromEntries(
      Object.entries(textos).map(([c, v]) => [c, typeof v === 'string' ? v.trim() : v]),
    ),
    imagen: imagen?.id ?? null,
    contenido,
  })
}

export const hayCambiosEnLaPublicacion = (
  original: FormularioDePublicacion,
  actual: FormularioDePublicacion,
): boolean => huella(original) !== huella(actual)

// Resultado de Google con las reglas del sitio (`metadatosDePublicacion`): el título propio o el
// de la publicación, con « | » y el nombre del sitio; la descripción propia o el extracto.
export function vistaDeGoogleDeLaPublicacion(
  formulario: Pick<
    FormularioDePublicacion,
    'titulo' | 'slug' | 'extracto' | 'seoTitulo' | 'seoDescripcion'
  >,
  nombreDelSitio: string,
) {
  const titulo = formulario.seoTitulo.trim() || formulario.titulo.trim() || 'Sin título'
  return {
    ruta: rutaDePublicacion(formulario.slug || 'se-genera-del-titulo'),
    titulo: nombreDelSitio ? `${titulo} | ${nombreDelSitio}` : titulo,
    descripcion: formulario.seoDescripcion.trim() || formulario.extracto.trim(),
  }
}
