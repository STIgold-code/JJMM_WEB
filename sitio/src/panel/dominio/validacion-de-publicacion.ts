import { esSlugValido, generarSlug } from '@/compartido/dominio/slug'

import {
  revisarContenido,
  tieneTextoVisible,
} from '@/modulos/blog/dominio/contenido-de-publicacion'
import { instanteDeLima } from './fecha-y-hora-en-lima'
import { ERROR_DE_FORMULARIO } from './formularios'
import { LARGO_DE_LA_DESCRIPCION_SEO, LARGO_DEL_EXTRACTO } from './formulario-de-publicacion'
import { LARGO_MAXIMO_CORTO, soloConError, textoDemasiadoLargo } from './lectura-de-formularios'
import {
  ERROR_CONTENIDO_GRANDE,
  ERROR_CONTENIDO_NO_SOPORTADO,
  type ErroresDePublicacion,
  type Leido,
  leerEnvio,
} from './envio-de-publicacion'

// Validación en el servidor del formulario de una publicación (`unknown`). Un borrador puede
// quedar incompleto (Payload no valida los borradores), pero siempre lleva título y una dirección
// válida (la dirección es única también entre borradores). Publicar exige lo que exige la
// colección: extracto, categoría y contenido con texto.
export type ModoDeGuardado = 'borrador' | 'publicar'

export interface PublicacionValidada {
  titulo: string
  slug: string
  extracto: string
  imagen: number | null
  categoria: number | null
  etiquetas: number[]
  fechaDePublicacion: string
  seo: { titulo: string | null; descripcion: string | null }
  // `null`: el contenido guardado no se toca.
  contenido: Record<string, unknown> | null
  // Imágenes del contenido, para comprobar que existen antes de escribir.
  imagenesDelContenido: number[]
  actualizadoEn: string | null
}

export type ValidacionDePublicacion =
  { valido: true; datos: PublicacionValidada } | { valido: false; errores: ErroresDePublicacion }

const largo = (texto: string, maximo: number) =>
  texto.length > maximo ? textoDemasiadoLargo(maximo) : null

function errorDelTitulo(titulo: string): string | null {
  return titulo === ''
    ? 'Escribe el título; un borrador también lo necesita.'
    : largo(titulo, LARGO_MAXIMO_CORTO)
}

function errorDelSlug(slug: string): string | null {
  if (!esSlugValido(slug))
    return 'Usa solo minúsculas, números y guiones. Por ejemplo «cierre-del-mes».'
  return largo(slug, LARGO_MAXIMO_CORTO)
}

function errorDelContenido(leido: Leido, modo: ModoDeGuardado): string | null {
  if (leido.contenido === null) return null
  const revision = revisarContenido(leido.contenido)
  if (!revision.soportado)
    return revision.motivo === 'grande' ? ERROR_CONTENIDO_GRANDE : ERROR_CONTENIDO_NO_SOPORTADO
  if (modo === 'publicar' && !tieneTextoVisible(leido.contenido))
    return 'Escribe el contenido antes de publicar. Un borrador sí se puede guardar vacío.'
  return null
}

function erroresParaPublicar(leido: Leido, modo: ModoDeGuardado): ErroresDePublicacion {
  if (modo !== 'publicar') return {}
  return soloConError({
    extracto: leido.extracto === '' ? 'Escribe el extracto antes de publicar.' : null,
    categoria: leido.categoria === null ? 'Elige la categoría antes de publicar.' : null,
  })
}

function errores(leido: Leido, modo: ModoDeGuardado): ErroresDePublicacion {
  const deLosCampos = soloConError({
    titulo: errorDelTitulo(leido.titulo),
    slug: errorDelSlug(leido.slug),
    extracto: largo(leido.extracto, LARGO_DEL_EXTRACTO),
    seoTitulo: largo(leido.seoTitulo, LARGO_MAXIMO_CORTO),
    seoDescripcion: largo(leido.seoDescripcion, LARGO_DE_LA_DESCRIPCION_SEO),
    fecha: leido.fecha === null ? 'Elige una fecha y hora que existan.' : null,
    contenido: errorDelContenido(leido, modo),
  })
  return { ...erroresParaPublicar(leido, modo), ...deLosCampos }
}

function aDatos(leido: Leido, fecha: string): PublicacionValidada {
  const revision = leido.contenido ? revisarContenido(leido.contenido) : null
  return {
    titulo: leido.titulo,
    slug: leido.slug,
    extracto: leido.extracto,
    imagen: leido.imagen,
    categoria: leido.categoria,
    etiquetas: leido.etiquetas,
    fechaDePublicacion: instanteDeLima(fecha),
    seo: { titulo: leido.seoTitulo || null, descripcion: leido.seoDescripcion || null },
    contenido: leido.contenido,
    imagenesDelContenido: revision?.soportado ? revision.imagenes : [],
    actualizadoEn: leido.actualizadoEn,
  }
}

export function validarPublicacion(
  entrada: unknown,
  modo: ModoDeGuardado,
): ValidacionDePublicacion {
  const leido = leerEnvio(entrada)
  if (!leido) return { valido: false, errores: { general: ERROR_DE_FORMULARIO } }
  // Sin dirección escrita, sale del título (como el campo de la colección).
  const conSlug = { ...leido, slug: leido.slug || generarSlug(leido.titulo) }
  const encontrados = errores(conSlug, modo)
  if (Object.keys(encontrados).length > 0 || conSlug.fecha === null)
    return { valido: false, errores: encontrados }
  return { valido: true, datos: aDatos(conSlug, conSlug.fecha) }
}
