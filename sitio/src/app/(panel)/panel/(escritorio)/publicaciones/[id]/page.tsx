import type { Metadata } from 'next'

import { obtenerEdicionDePublicacion } from '@/panel/aplicacion/consultar-publicacion'
import { EdicionDePublicacion } from '@/panel/componentes/publicaciones/edicion-de-publicacion'
import { PublicacionNoEncontrada } from '@/panel/componentes/publicaciones/publicacion-no-encontrada'
import { puedeEliminarPublicaciones } from '@/panel/dominio/publicaciones'
import { crearLecturaDePublicaciones } from '@/panel/infraestructura/lectura-de-publicaciones-payload'
import { exigirSesion, rolDeLaSesion } from '@/panel/infraestructura/sesion-del-panel'

export const metadata: Metadata = { title: 'Editar publicación' }

interface Props {
  params: Promise<{ id: string }>
}

// Edición de una publicación: su última versión (borrador o publicada) y su estado en el blog. Las
// lecturas usan la Local API con los permisos de quien entra; el id de la URL se valida antes.
export default async function PaginaDeLaPublicacion({ params }: Props) {
  const sesion = await exigirSesion()
  const { id } = await params
  const datos = await obtenerEdicionDePublicacion(
    crearLecturaDePublicaciones(sesion),
    id,
    new Date(),
  )
  if (!datos?.publicacion) return <PublicacionNoEncontrada />
  // `key`: al cambiar de publicación (o tras crearla) el formulario empieza de nuevo.
  return (
    <EdicionDePublicacion
      key={datos.publicacion.id}
      datos={datos}
      puedeEliminar={puedeEliminarPublicaciones(rolDeLaSesion(sesion))}
    />
  )
}
