import type { Metadata } from 'next'

import { PantallaDeEquivalencias } from '@/panel/componentes/equivalencias/pantalla-de-equivalencias'
import { puedeEliminarDelCatalogo } from '@/panel/dominio/catalogo'
import { crearRepositorioDeEquivalencias } from '@/panel/infraestructura/equivalencias-payload'
import { exigirSesion, rolDeLaSesion } from '@/panel/infraestructura/sesion-del-panel'

export const metadata: Metadata = { title: 'Buscador de códigos' }

// Equivalencias del buscador del código de producto SUNAT. Las lecturas usan la Local API con
// los permisos de quien entra; el botón de borrar solo se muestra al administrador (y la acción
// lo vuelve a comprobar).
export default async function PaginaDelBuscadorDeCodigos() {
  const sesion = await exigirSesion()
  const equivalencias = await crearRepositorioDeEquivalencias(sesion).listar()
  return (
    <PantallaDeEquivalencias
      equivalencias={equivalencias}
      puedeEliminar={puedeEliminarDelCatalogo(rolDeLaSesion(sesion))}
    />
  )
}
