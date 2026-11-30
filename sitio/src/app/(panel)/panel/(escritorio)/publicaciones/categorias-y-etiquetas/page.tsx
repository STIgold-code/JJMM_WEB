import type { Metadata } from 'next'

import { obtenerTaxonomias } from '@/panel/aplicacion/consultar-taxonomias'
import { PantallaDeTaxonomias } from '@/panel/componentes/publicaciones/taxonomias/pantalla-de-taxonomias'
import { puedeEliminarTaxonomias } from '@/panel/dominio/taxonomias'
import { exigirSesion, rolDeLaSesion } from '@/panel/infraestructura/sesion-del-panel'
import { crearRepositorioDeTaxonomias } from '@/panel/infraestructura/taxonomias-payload'

export const metadata: Metadata = { title: 'Categorías y etiquetas' }

// Categorías y etiquetas del blog, con cuántas publicaciones usan cada una. Las lecturas usan la
// Local API con los permisos de quien entra; solo el administrador ve «Eliminar».
export default async function PaginaDeCategoriasYEtiquetas() {
  const sesion = await exigirSesion()
  const datos = await obtenerTaxonomias(crearRepositorioDeTaxonomias(sesion))
  return (
    <PantallaDeTaxonomias
      datos={datos}
      puedeEliminar={puedeEliminarTaxonomias(rolDeLaSesion(sesion))}
    />
  )
}
