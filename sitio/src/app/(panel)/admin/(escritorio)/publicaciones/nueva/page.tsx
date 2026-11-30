import type { Metadata } from 'next'

import { obtenerNuevaPublicacion } from '@/panel/aplicacion/consultar-publicacion'
import { EdicionDePublicacion } from '@/panel/componentes/publicaciones/edicion-de-publicacion'
import { crearLecturaDePublicaciones } from '@/panel/infraestructura/lectura-de-publicaciones-payload'
import { exigirSesion } from '@/panel/infraestructura/sesion-del-panel'

export const metadata: Metadata = { title: 'Nueva publicación' }

// Una publicación nueva: el mismo formulario de la edición, vacío y con la fecha de ahora (hora de
// Lima). Al guardarla por primera vez (borrador o publicada) se pasa a su edición.
export default async function PaginaDeNuevaPublicacion() {
  const sesion = await exigirSesion()
  const datos = await obtenerNuevaPublicacion(crearLecturaDePublicaciones(sesion), new Date())
  return <EdicionDePublicacion datos={datos} puedeEliminar={false} />
}
