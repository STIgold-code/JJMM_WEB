import { isDeepStrictEqual } from 'node:util'
import { APIError, type CollectionBeforeChangeHook } from 'payload'

import {
  MAXIMO_DE_CARACTERES,
  MAXIMO_DE_NODOS,
  revisarContenido,
} from '../dominio/contenido-de-publicacion'

// Hook `beforeChange` de `publicaciones`: el contenido se guarda solo si cumple la misma regla
// estricta que el editor del panel (`revisarContenido`: párrafos, títulos 2 y 3, listas, citas,
// negrita, cursiva, enlaces permitidos, saltos de línea e imágenes de `medios`). Vale para el
// panel, el /motor y la API, y también para los borradores: un `validate` de campo no correría
// al guardar un borrador, y un borrador se publica después tal cual.
//
// Lo ya guardado no se toca: si el contenido llega igual al que tenía el documento (por ejemplo,
// uno escrito desde el /motor antes de esta regla, que el panel conserva sin editar), pasa.
export const ERROR_DE_CONTENIDO_NO_ADMITIDO =
  'El contenido tiene elementos que el sitio no admite. Usa solo párrafos, títulos y subtítulos, listas, citas, negrita, cursiva, enlaces (https, rutas del sitio, correos o celulares) e imágenes de la biblioteca.'
export const ERROR_DE_CONTENIDO_GRANDE = `El contenido es demasiado largo: admite hasta ${MAXIMO_DE_NODOS} elementos y ${MAXIMO_DE_CARACTERES} caracteres.`

export class ContenidoNoAdmitidoError extends APIError {
  constructor(mensaje: string) {
    super(mensaje, 400, { errors: [{ path: 'contenido', message: mensaje }] }, true)
    this.name = 'ContenidoNoAdmitidoError'
  }
}

export const revisarContenidoDePublicacion: CollectionBeforeChangeHook = ({
  data,
  originalDoc,
}) => {
  const { contenido } = data
  if (contenido === undefined || contenido === null) return data
  if (originalDoc && isDeepStrictEqual(contenido, originalDoc.contenido)) return data
  const revision = revisarContenido(contenido)
  if (revision.soportado) return data
  throw new ContenidoNoAdmitidoError(
    revision.motivo === 'grande' ? ERROR_DE_CONTENIDO_GRANDE : ERROR_DE_CONTENIDO_NO_ADMITIDO,
  )
}
