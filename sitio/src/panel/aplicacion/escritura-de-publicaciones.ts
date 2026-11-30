import type { ErroresDePublicacion } from '../dominio/envio-de-publicacion'
import type { EstadoDePublicacion } from '../dominio/estado-de-publicacion'
import type { Aviso } from '../dominio/respuesta-al-mensaje'
import type { ModoDeGuardado, PublicacionValidada } from '../dominio/validacion-de-publicacion'
import type { RechazoDelRepositorio } from './resultados-de-escritura'

// Contrato de las escrituras de publicaciones (borradores de Payload) y sus resultados.

// Lo guardado que hace falta antes de escribir sobre una publicación.
export interface EstadoParaGuardar {
  // `updatedAt` de la última versión: si no es el del formulario, alguien guardó mientras tanto.
  actualizadoEn: string
  // El contenido guardado lo admite el editor del panel (si no, nunca se reescribe).
  contenidoEditable: boolean
  publicada: boolean
}

export interface ReferenciasPedidas {
  categoria: number | null
  etiquetas: number[]
  imagenes: number[]
}

export interface ReferenciasExistentes {
  categoria: boolean
  etiquetas: boolean
  // Las imágenes pedidas que existen y son imágenes.
  imagenes: ReadonlySet<number>
}

export type EscrituraDePublicacion =
  { estado: 'hecho'; id: number; titulo: string; actualizadoEn: string } | RechazoDelRepositorio

export interface RepositorioDeEscrituraDePublicaciones {
  leerParaGuardar(id: number): Promise<EstadoParaGuardar | null>
  comprobarReferencias(pedidas: ReferenciasPedidas): Promise<ReferenciasExistentes>
  crear(datos: PublicacionValidada, modo: ModoDeGuardado): Promise<EscrituraDePublicacion>
  guardar(
    id: number,
    datos: PublicacionValidada,
    modo: ModoDeGuardado,
  ): Promise<EscrituraDePublicacion>
  // Deja de mostrarla en el blog: la fila principal vuelve a borrador.
  despublicar(id: number): Promise<EscrituraDePublicacion>
  eliminar(id: number): Promise<EscrituraDePublicacion>
}

// Cómo quedó la publicación tras escribir, para que la pantalla siga sin recargar.
export interface PublicacionEscrita {
  id: number
  estado: EstadoDePublicacion
  actualizadoEn: string
  slugPublico: string | null
}

export type EstadoDelGuardadoDePublicacion =
  | { estado: 'guardado'; aviso: Aviso; publicacion: PublicacionEscrita }
  | { estado: 'invalido'; errores: ErroresDePublicacion }
  | { estado: 'error'; error: string }

export const TEXTOS_DE_PUBLICACIONES = {
  inexistente:
    'No encontramos esa publicación. Puede que alguien la haya eliminado; vuelve a Publicaciones.',
  invalido:
    'No se pudo guardar: algún dato no es válido. Revisa la publicación e inténtalo de nuevo.',
}

export const ERROR_PUBLICACION_CAMBIADA =
  'Alguien guardó esta publicación mientras editabas. Recarga la página para ver lo último; tus cambios no se guardaron.'
export const ERROR_CONTENIDO_NO_EDITABLE =
  'El contenido guardado tiene algo que el editor no admite: por ahora solo el desarrollador puede cambiarlo. El resto de la publicación sí se puede guardar.'
export const ERROR_CATEGORIA_INEXISTENTE =
  'Esa categoría ya no existe. Elige otra o crea una nueva.'
export const ERROR_ETIQUETA_INEXISTENTE =
  'Alguna etiqueta ya no existe. Quítala y vuelve a agregarla.'
export const ERROR_IMAGEN_INEXISTENTE = 'Esa imagen ya no está en Imágenes. Elige otra.'
export const ERROR_IMAGEN_DEL_CONTENIDO =
  'Una imagen del contenido ya no está en Imágenes. Quítala e inserta otra.'
export const ERROR_SLUG_REPETIDO = 'Ya hay otra publicación con esa dirección. Cambia la dirección.'
export const ERROR_AL_DESPUBLICAR =
  'No se pudo despublicar: lo último guardado tiene campos incompletos. Complétalos, guarda el borrador y vuelve a intentarlo.'
