'use server'

import {
  type EstadoDelGuardadoDeTextos,
  guardarTextosDePagina,
} from '../aplicacion/guardar-textos-de-pagina'
import { crearRepositorioDeTextosDePagina } from '../infraestructura/textos-de-pagina-payload'
import { exigirSesion } from '../infraestructura/sesion-del-panel'
import { conRevalidacion, seGuardo } from './revalidacion'

// Guardar los textos de /guia o /blog. Exige la sesión primero (sin ella, `redirect` corta antes
// de tocar Payload), valida todo lo demás como dato hostil (la página sale de una lista cerrada)
// y escribe con los permisos de la cuenta: las dos globales las actualiza todo el equipo.
export async function guardarLosTextosDePagina(
  formulario: unknown,
): Promise<EstadoDelGuardadoDeTextos> {
  const sesion = await exigirSesion()
  const repositorio = crearRepositorioDeTextosDePagina(sesion)
  return conRevalidacion(guardarTextosDePagina(repositorio, formulario), seGuardo)
}
