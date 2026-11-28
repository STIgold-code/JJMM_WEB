import type { Payload, TypedUser } from 'payload'

// Las imágenes de `ids` que existen en `medios`, la cuenta puede leer y son imágenes (no otro tipo
// de archivo). Las escrituras que guardan una relación a `medios` (página de inicio, datos del
// estudio, menú del sitio) la usan antes de tocar Payload: así el error llega a su campo.
export async function imagenesExistentes(
  payload: Payload,
  permisos: { overrideAccess: false; user: TypedUser },
  ids: readonly number[],
): Promise<ReadonlySet<number>> {
  if (ids.length === 0) return new Set<number>()
  const { docs } = await payload.find({
    collection: 'medios',
    where: { id: { in: [...ids] } },
    select: { mimeType: true },
    pagination: false,
    depth: 0,
    ...permisos,
  })
  return new Set(docs.filter((d) => d.mimeType?.startsWith('image/')).map((d) => d.id))
}
