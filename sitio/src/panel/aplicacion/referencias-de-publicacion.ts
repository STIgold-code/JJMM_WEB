import type { ErroresDePublicacion } from '../dominio/envio-de-publicacion'
import type { PublicacionValidada } from '../dominio/validacion-de-publicacion'
import {
  ERROR_CATEGORIA_INEXISTENTE,
  ERROR_CONTENIDO_NO_EDITABLE,
  ERROR_ETIQUETA_INEXISTENTE,
  ERROR_IMAGEN_DEL_CONTENIDO,
  ERROR_IMAGEN_INEXISTENTE,
  ERROR_SLUG_REPETIDO,
  type EstadoParaGuardar,
  type RepositorioDeEscrituraDePublicaciones,
} from './escritura-de-publicaciones'

// Comprobaciones del servidor que necesitan la base, antes de escribir: que la categoría, las
// etiquetas y las imágenes existan, y que el contenido se mande solo si el editor lo admite.

// El contenido llega `null` solo si lo guardado no es editable (entonces no se toca). Mandar
// contenido sobre uno no editable lo reescribiría: se rechaza sin escribir.
export function errorDeConsistencia(
  datos: PublicacionValidada,
  guardada: EstadoParaGuardar | null,
): ErroresDePublicacion | 'formulario' | null {
  const editable = guardada?.contenidoEditable ?? true
  if (!editable && datos.contenido !== null) return { contenido: ERROR_CONTENIDO_NO_EDITABLE }
  if (editable && datos.contenido === null) return 'formulario'
  return null
}

export async function erroresDeReferencias(
  repositorio: RepositorioDeEscrituraDePublicaciones,
  datos: PublicacionValidada,
): Promise<ErroresDePublicacion | null> {
  const principal = datos.imagen === null ? [] : [datos.imagen]
  const existentes = await repositorio.comprobarReferencias({
    categoria: datos.categoria,
    etiquetas: datos.etiquetas,
    imagenes: [...new Set([...principal, ...datos.imagenesDelContenido])],
  })
  const errores: ErroresDePublicacion = {}
  if (!existentes.categoria) errores.categoria = ERROR_CATEGORIA_INEXISTENTE
  if (!existentes.etiquetas) errores.etiquetas = ERROR_ETIQUETA_INEXISTENTE
  if (datos.imagen !== null && !existentes.imagenes.has(datos.imagen))
    errores.imagen = ERROR_IMAGEN_INEXISTENTE
  if (!datos.imagenesDelContenido.every((id) => existentes.imagenes.has(id)))
    errores.contenido = ERROR_IMAGEN_DEL_CONTENIDO
  return Object.keys(errores).length > 0 ? errores : null
}

// Campos que rechazó Payload (un 400), con el texto del panel junto a su campo.
const POR_CAMPO: Readonly<Record<string, ErroresDePublicacion>> = {
  titulo: { titulo: 'Revisa el título.' },
  slug: { slug: ERROR_SLUG_REPETIDO },
  extracto: { extracto: 'Revisa el extracto.' },
  imagen: { imagen: ERROR_IMAGEN_INEXISTENTE },
  contenido: { contenido: 'Revisa el contenido.' },
  categoria: { categoria: ERROR_CATEGORIA_INEXISTENTE },
  etiquetas: { etiquetas: ERROR_ETIQUETA_INEXISTENTE },
  fechaDePublicacion: { fecha: 'Revisa la fecha de publicación.' },
  'seo.titulo': { seoTitulo: 'Revisa el título para Google.' },
  'seo.descripcion': { seoDescripcion: 'Revisa la descripción para Google.' },
}

export const erroresDelCampo = (campo: string): ErroresDePublicacion | undefined => POR_CAMPO[campo]
