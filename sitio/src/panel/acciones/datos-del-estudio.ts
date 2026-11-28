'use server'

import {
  type EstadoDelGuardadoDelEstudio,
  guardarDatosDelEstudio,
} from '../aplicacion/guardar-datos-del-estudio'
import { ERROR_SIN_PERMISO } from '../aplicacion/gestionar-mensajes'
import { crearRepositorioDelEstudio } from '../infraestructura/datos-del-estudio-payload'
import { exigirAdministrador } from '../infraestructura/sesion-del-panel'
import { conRevalidacion, seGuardo } from './revalidacion'

// Guardar «Datos del estudio», solo del administrador. Pasa primero por `exigirAdministrador` (sin
// sesión redirige al ingreso; con la de un editor no lee ni escribe nada), valida todo lo demás
// como dato hostil y escribe con los permisos de la cuenta. Tras escribir se revalida el panel.
export async function guardarLosDatosDelEstudio(
  formulario: unknown,
): Promise<EstadoDelGuardadoDelEstudio> {
  const sesion = await exigirAdministrador()
  if (!sesion) return { estado: 'error', error: ERROR_SIN_PERMISO }
  const repositorio = crearRepositorioDelEstudio(sesion)
  return conRevalidacion(guardarDatosDelEstudio(repositorio, formulario), seGuardo)
}
