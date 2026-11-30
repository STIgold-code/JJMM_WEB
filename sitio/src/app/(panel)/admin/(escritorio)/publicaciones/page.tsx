import type { Metadata } from 'next'

import { obtenerPublicaciones } from '@/panel/aplicacion/consultar-publicaciones'
import { PantallaDePublicaciones } from '@/panel/componentes/publicaciones/pantalla-de-publicaciones'
import {
  leerConsultaDePublicaciones,
  puedeEliminarPublicaciones,
} from '@/panel/dominio/publicaciones'
import { crearLecturaDePublicaciones } from '@/panel/infraestructura/lectura-de-publicaciones-payload'
import { exigirSesion, rolDeLaSesion } from '@/panel/infraestructura/sesion-del-panel'
import { crearRepositorioDeTextosDePagina } from '@/panel/infraestructura/textos-de-pagina-payload'

export const metadata: Metadata = { title: 'Publicaciones' }

interface Props {
  searchParams: Promise<Readonly<Record<string, string | string[] | undefined>>>
}

// Publicaciones del blog: filtro, búsqueda y página salen de la URL; las lecturas usan la Local API
// con los permisos de quien entra (la última versión de cada una y su estado público).
export default async function PaginaDePublicaciones({ searchParams }: Props) {
  const sesion = await exigirSesion()
  const consulta = leerConsultaDePublicaciones(await searchParams)
  const [datos, textosDelBlog] = await Promise.all([
    obtenerPublicaciones(crearLecturaDePublicaciones(sesion), consulta),
    crearRepositorioDeTextosDePagina(sesion).leer('blog'),
  ])
  return (
    <PantallaDePublicaciones
      consulta={consulta}
      datos={datos}
      textosDelBlog={textosDelBlog}
      puedeEliminar={puedeEliminarPublicaciones(rolDeLaSesion(sesion))}
    />
  )
}
