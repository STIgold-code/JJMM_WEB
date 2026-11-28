'use server'

import {
  type EstadoDelGuardadoDeSeccion,
  guardarSeccionDelInicio,
} from '../aplicacion/guardar-seccion-del-inicio'
import { crearEscrituraDeLaPaginaDeInicio } from '../infraestructura/escritura-de-la-pagina-de-inicio-payload'
import { exigirSesion } from '../infraestructura/sesion-del-panel'
import { conRevalidacion, seGuardo } from './revalidacion'

// Guardar una sección del inicio (no el carrusel). Exige la sesión primero (sin ella, `redirect`
// corta antes de tocar Payload), valida en el servidor todo lo que llega del navegador y escribe
// con los permisos de la cuenta: la global la actualiza todo el equipo (`soloEquipo`). Del
// navegador solo se toman los campos de esa sección; el resto de la página se lee de lo guardado.
export async function guardarLaSeccion(formulario: unknown): Promise<EstadoDelGuardadoDeSeccion> {
  const sesion = await exigirSesion()
  const repositorio = crearEscrituraDeLaPaginaDeInicio(sesion)
  return conRevalidacion(guardarSeccionDelInicio(repositorio, formulario), seGuardo)
}
