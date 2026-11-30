'use server'

import {
  crearDesdeElEditor,
  eliminarTaxonomia,
  type EstadoDelGuardadoDeTaxonomia,
  guardarTaxonomia,
  type ResultadoDeAlta,
} from '../aplicacion/gestionar-taxonomias'
import type { ResultadoDeAccionRapida } from '../aplicacion/resultados-de-escritura'
import { ERROR_DE_FORMULARIO } from '../dominio/formularios'
import type { TipoDeTaxonomia } from '../dominio/taxonomias'
import { crearRepositorioDeTaxonomias } from '../infraestructura/taxonomias-payload'
import { exigirSesion, rolDeLaSesion } from '../infraestructura/sesion-del-panel'
import { conRevalidacion, salioBien, seGuardo } from './revalidacion'

// Escrituras de categorías y etiquetas del blog. Cada una exige la sesión primero, valida el tipo
// (solo `categoria` o `etiqueta`) y el resto en el servidor, y escribe con los permisos de la
// cuenta. El equipo crea y renombra; solo el administrador elimina.
const esTipo = (valor: unknown): valor is TipoDeTaxonomia =>
  valor === 'categoria' || valor === 'etiqueta'

// `id` nulo crea.
export async function guardarLaTaxonomia(
  tipo: unknown,
  id: unknown,
  formulario: unknown,
): Promise<EstadoDelGuardadoDeTaxonomia> {
  const sesion = await exigirSesion()
  if (!esTipo(tipo)) return { estado: 'error', error: ERROR_DE_FORMULARIO }
  const guardado = guardarTaxonomia(crearRepositorioDeTaxonomias(sesion), { tipo, id, formulario })
  return conRevalidacion(guardado, seGuardo)
}

// Desde el editor de una publicación: elegir una existente por su nombre o crearla.
export async function crearLaTaxonomiaDesdeElEditor(
  tipo: unknown,
  nombre: unknown,
): Promise<ResultadoDeAlta> {
  const sesion = await exigirSesion()
  if (!esTipo(tipo)) return { ok: false, error: ERROR_DE_FORMULARIO }
  const alta = crearDesdeElEditor(crearRepositorioDeTaxonomias(sesion), { tipo, nombre })
  return conRevalidacion(alta, (resultado) => resultado.ok && resultado.creada)
}

export async function eliminarLaTaxonomia(
  tipo: unknown,
  id: unknown,
): Promise<ResultadoDeAccionRapida> {
  const sesion = await exigirSesion()
  if (!esTipo(tipo)) return { ok: false, error: ERROR_DE_FORMULARIO }
  const entrada = { tipo, id, rol: rolDeLaSesion(sesion) }
  return conRevalidacion(
    eliminarTaxonomia(crearRepositorioDeTaxonomias(sesion), entrada),
    salioBien,
  )
}
