import type { Metadata } from 'next'

import { PantallaDelMenuDelSitio } from '@/panel/componentes/menu-del-sitio/pantalla-del-menu-del-sitio'
import { SoloParaElAdministrador } from '@/panel/componentes/usuarios/solo-para-el-administrador'
import { RUTA_DEL_INICIO } from '@/panel/dominio/rutas-del-panel'
import { crearRepositorioDelMenu } from '@/panel/infraestructura/menu-del-sitio-payload'
import { exigirAdministrador } from '@/panel/infraestructura/sesion-del-panel'

export const metadata: Metadata = { title: 'Menú del sitio' }

// «Menú del sitio» (global `navegacion`), solo para el administrador: sin sesión lleva al ingreso
// y a un editor le explica por qué no puede (lo decide el servidor, no el menú). Las anclas que se
// pueden elegir salen de la página de inicio guardada.
export default async function PaginaDelMenuDelSitio() {
  const sesion = await exigirAdministrador()
  if (!sesion)
    return (
      <SoloParaElAdministrador
        texto="El menú del sitio lo cambia el administrador, porque un enlace roto se ve en todas las páginas."
        volverA={{ ruta: RUTA_DEL_INICIO, texto: 'Volver al inicio' }}
      />
    )
  const datos = await crearRepositorioDelMenu(sesion).leer()
  return <PantallaDelMenuDelSitio datos={datos} />
}
