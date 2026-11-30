import type { Payload, TypedUser } from 'payload'

import type {
  ReferenciasExistentes,
  ReferenciasPedidas,
} from '../aplicacion/escritura-de-publicaciones'
import { imagenesExistentes } from './imagenes-existentes-payload'

type Permisos = { overrideAccess: false; user: TypedUser; depth: 0 }

async function existenTodas(
  payload: Payload,
  permisos: Permisos,
  coleccion: 'categorias' | 'etiquetas',
  ids: readonly number[],
): Promise<boolean> {
  if (ids.length === 0) return true
  const { totalDocs } = await payload.count({
    collection: coleccion,
    where: { id: { in: [...ids] } },
    overrideAccess: false,
    user: permisos.user,
  })
  return totalDocs === new Set(ids).size
}

// Antes de escribir una publicación: la categoría y las etiquetas existen, y las imágenes (la
// principal y las del contenido) existen en `medios` y son imágenes. Así un id ajeno o borrado
// vuelve como error de su campo y nunca llega a Payload.
export async function comprobarReferencias(
  payload: Payload,
  permisos: Permisos,
  pedidas: ReferenciasPedidas,
): Promise<ReferenciasExistentes> {
  const categorias = pedidas.categoria === null ? [] : [pedidas.categoria]
  const [categoria, etiquetas, imagenes] = await Promise.all([
    existenTodas(payload, permisos, 'categorias', categorias),
    existenTodas(payload, permisos, 'etiquetas', pedidas.etiquetas),
    imagenesExistentes(payload, { overrideAccess: false, user: permisos.user }, pedidas.imagenes),
  ])
  return { categoria, etiquetas, imagenes }
}
