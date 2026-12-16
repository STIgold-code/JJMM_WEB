'use server'

import {
  eliminarEquivalencia,
  type EstadoDelGuardadoDeEquivalencia,
  guardarEquivalencia,
} from '../aplicacion/gestionar-equivalencias'
import type { ResultadoDeAccionRapida } from '../aplicacion/resultados-de-escritura'
import { crearRepositorioDeEquivalencias } from '../infraestructura/equivalencias-payload'
import { exigirSesion, rolDeLaSesion } from '../infraestructura/sesion-del-panel'
import { conRevalidacion, salioBien, seGuardo } from './revalidacion'

// Escrituras de las equivalencias del buscador de códigos. Cada una exige la sesión primero (sin
// ella, `redirect` corta antes de tocar Payload), valida en el servidor lo que llega del
// navegador y escribe con los permisos de la cuenta. El equipo crea y edita; solo el
// administrador elimina.

// `id` nulo crea una equivalencia nueva.
export async function guardarLaEquivalencia(
  id: unknown,
  formulario: unknown,
): Promise<EstadoDelGuardadoDeEquivalencia> {
  const sesion = await exigirSesion()
  const guardado = guardarEquivalencia(crearRepositorioDeEquivalencias(sesion), { id, formulario })
  return conRevalidacion(guardado, seGuardo)
}

export async function eliminarLaEquivalencia(id: unknown): Promise<ResultadoDeAccionRapida> {
  const sesion = await exigirSesion()
  const entrada = { id, rol: rolDeLaSesion(sesion) }
  return conRevalidacion(
    eliminarEquivalencia(crearRepositorioDeEquivalencias(sesion), entrada),
    salioBien,
  )
}
