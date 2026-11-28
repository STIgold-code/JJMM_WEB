import type { Metadata } from 'next'

import { obtenerEdicionDeSeccion } from '@/panel/aplicacion/consultar-seccion-del-inicio'
import { EdicionDeSeccion } from '@/panel/componentes/seccion/edicion-de-seccion'
import { SeccionNoEncontrada } from '@/panel/componentes/seccion/seccion-no-encontrada'
import { crearLecturaDeSeccionDelInicio } from '@/panel/infraestructura/lectura-de-seccion-del-inicio-payload'
import { exigirSesion, rolDeLaSesion } from '@/panel/infraestructura/sesion-del-panel'

export const metadata: Metadata = { title: 'Sección del inicio' }

interface Props {
  searchParams: Promise<{ seccion?: string | string[] }>
}

// Editor de una sección de la página de inicio (no el carrusel, que tiene el suyo). `seccion` es
// el id del bloque y se valida antes de consultar; el formulario se elige por su tipo. La global
// la edita todo el equipo (`soloEquipo`); el menú del sitio, solo el administrador.
export default async function PaginaDeLaSeccion({ searchParams }: Props) {
  const sesion = await exigirSesion()
  const { seccion } = await searchParams
  const datos = await obtenerEdicionDeSeccion(crearLecturaDeSeccionDelInicio(sesion), seccion)
  if (!datos) return <SeccionNoEncontrada />
  // `key`: al cambiar de sección el formulario empieza de nuevo.
  return (
    <EdicionDeSeccion
      key={datos.seccion.id}
      datos={datos}
      puedeEditarElMenu={rolDeLaSesion(sesion) === 'administrador'}
    />
  )
}
