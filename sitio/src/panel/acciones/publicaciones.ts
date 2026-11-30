'use server'

import type { EstadoDelGuardadoDePublicacion } from '../aplicacion/escritura-de-publicaciones'
import {
  despublicarPublicacion,
  eliminarPublicacion,
  guardarPublicacion,
} from '../aplicacion/guardar-publicacion'
import type { ResultadoDeAccionRapida } from '../aplicacion/resultados-de-escritura'
import { crearEscrituraDePublicaciones } from '../infraestructura/escritura-de-publicaciones-payload'
import { exigirSesion, rolDeLaSesion } from '../infraestructura/sesion-del-panel'
import { conRevalidacion, salioBien, seGuardo } from './revalidacion'

// Escrituras de las publicaciones del blog. Cada una exige la sesión primero (sin ella, `redirect`
// corta antes de tocar Payload), valida en el servidor todo lo que llega del navegador (también
// el contenido de Lexical, nodo por nodo) y escribe con los permisos de la cuenta. Un editor guarda
// y publica (L14); solo el administrador elimina.

// `id` nulo crea la publicación.
export async function guardarBorradorDeLaPublicacion(
  id: unknown,
  formulario: unknown,
): Promise<EstadoDelGuardadoDePublicacion> {
  const sesion = await exigirSesion()
  const repositorio = crearEscrituraDePublicaciones(sesion)
  return conRevalidacion(
    guardarPublicacion(repositorio, { id, formulario, modo: 'borrador' }),
    seGuardo,
  )
}

export async function publicarLaPublicacion(
  id: unknown,
  formulario: unknown,
): Promise<EstadoDelGuardadoDePublicacion> {
  const sesion = await exigirSesion()
  const repositorio = crearEscrituraDePublicaciones(sesion)
  return conRevalidacion(
    guardarPublicacion(repositorio, { id, formulario, modo: 'publicar' }),
    seGuardo,
  )
}

export async function despublicarLaPublicacion(
  id: unknown,
): Promise<EstadoDelGuardadoDePublicacion> {
  const sesion = await exigirSesion()
  return conRevalidacion(
    despublicarPublicacion(crearEscrituraDePublicaciones(sesion), { id }),
    seGuardo,
  )
}

export async function eliminarLaPublicacion(id: unknown): Promise<ResultadoDeAccionRapida> {
  const sesion = await exigirSesion()
  const entrada = { id, rol: rolDeLaSesion(sesion) }
  return conRevalidacion(
    eliminarPublicacion(crearEscrituraDePublicaciones(sesion), entrada),
    salioBien,
  )
}
