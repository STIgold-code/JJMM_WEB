import type { Metadata } from 'next'

import { PantallaDeDatosDelEstudio } from '@/panel/componentes/datos-del-estudio/pantalla-de-datos-del-estudio'
import { SoloParaElAdministrador } from '@/panel/componentes/usuarios/solo-para-el-administrador'
import { RUTA_DEL_INICIO } from '@/panel/dominio/rutas-del-panel'
import { crearRepositorioDelEstudio } from '@/panel/infraestructura/datos-del-estudio-payload'
import { exigirAdministrador } from '@/panel/infraestructura/sesion-del-panel'

export const metadata: Metadata = { title: 'Datos del estudio' }

// «Datos del estudio» (global `configuracion-del-sitio`), solo para el administrador: sin sesión
// lleva al ingreso y a un editor le explica por qué no puede (lo decide el servidor, no el menú).
// La lectura usa la Local API con los permisos de quien entra.
export default async function PaginaDeDatosDelEstudio() {
  const sesion = await exigirAdministrador()
  if (!sesion)
    return (
      <SoloParaElAdministrador
        texto="El nombre, el logotipo, los celulares y las redes del estudio los cambia el administrador, porque se ven en todo el sitio."
        volverA={{ ruta: RUTA_DEL_INICIO, texto: 'Volver al inicio' }}
      />
    )
  const { guardado, actualizadoEn } = await crearRepositorioDelEstudio(sesion).leer()
  return <PantallaDeDatosDelEstudio guardado={guardado} actualizadoEn={actualizadoEn} />
}
