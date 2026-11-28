'use server'

import { ERROR_SIN_PERMISO } from '../aplicacion/gestionar-mensajes'
import {
  type EstadoDelGuardadoDelMenu,
  guardarMenuDelSitio,
} from '../aplicacion/guardar-menu-del-sitio'
import { crearRepositorioDelMenu } from '../infraestructura/menu-del-sitio-payload'
import { exigirAdministrador } from '../infraestructura/sesion-del-panel'
import { conRevalidacion, seGuardo } from './revalidacion'

// Guardar «Menú del sitio» (la lista entera, en orden), solo del administrador. Pasa primero por
// `exigirAdministrador` (sin sesión redirige al ingreso; con la de un editor no lee ni escribe
// nada), valida todo como dato hostil y escribe con los permisos de la cuenta.
export async function guardarElMenuDelSitio(
  formulario: unknown,
): Promise<EstadoDelGuardadoDelMenu> {
  const sesion = await exigirAdministrador()
  if (!sesion) return { estado: 'error', error: ERROR_SIN_PERMISO }
  const repositorio = crearRepositorioDelMenu(sesion)
  return conRevalidacion(guardarMenuDelSitio(repositorio, formulario), seGuardo)
}
