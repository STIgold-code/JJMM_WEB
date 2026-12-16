import type { Rol } from '@/compartido/dominio/roles'

import { puedeEliminarDelCatalogo } from '../dominio/catalogo'
import {
  avisoDeEquivalenciaEliminada,
  avisoDeEquivalenciaGuardada,
  ERROR_DE_PALABRA_REPETIDA,
  type EquivalenciaDelPanel,
  type EquivalenciaValidada,
  type ErroresDeEquivalencia,
  palabraRepetida,
  validarEquivalencia,
} from '../dominio/equivalencias'
import { leerId } from '../dominio/identificadores'
import { ERROR_SIN_PERMISO } from './gestionar-mensajes'
import {
  type EstadoDelGuardado,
  estadoDelRechazo,
  type RechazoDelRepositorio,
  type ResultadoDeAccionRapida,
  textoDelRechazo,
} from './resultados-de-escritura'

export type EscrituraDeEquivalencia = { estado: 'hecho'; palabra: string } | RechazoDelRepositorio

// Equivalencias del buscador, con los permisos de la sesión.
export interface RepositorioDeEquivalencias {
  listar(): Promise<EquivalenciaDelPanel[]>
  crear(datos: EquivalenciaValidada): Promise<EscrituraDeEquivalencia>
  guardar(id: number, datos: EquivalenciaValidada): Promise<EscrituraDeEquivalencia>
  eliminar(id: number): Promise<EscrituraDeEquivalencia>
}

export type EstadoDelGuardadoDeEquivalencia = EstadoDelGuardado<ErroresDeEquivalencia>

export const TEXTOS_DE_EQUIVALENCIAS = {
  inexistente:
    'No encontramos esa equivalencia. Puede que alguien la haya eliminado; recarga la página.',
  invalido: 'No se pudo guardar la equivalencia: algún dato no es válido.',
}

// Un 400 de la colección vuelve a su campo. En `palabraNormalizada` (el índice único, que el
// panel no muestra) es una palabra que ya tiene equivalencia: otra persona la creó a la vez.
function erroresDelCampo(campo: string): ErroresDeEquivalencia | undefined {
  if (campo === 'palabraNormalizada') return { palabra: ERROR_DE_PALABRA_REPETIDA }
  if (campo === 'palabra') return { palabra: 'Revisa la palabra.' }
  if (campo === 'termino') return { termino: 'Revisa el término.' }
  return undefined
}

// `id` nulo crea. Una palabra que ya tiene equivalencia se rechaza junto al campo antes de
// escribir; el índice único de la colección lo vuelve a impedir.
export async function guardarEquivalencia(
  repositorio: RepositorioDeEquivalencias,
  entrada: { id: unknown; formulario: unknown },
): Promise<EstadoDelGuardadoDeEquivalencia> {
  const id = entrada.id === null ? null : leerId(entrada.id)
  if (entrada.id !== null && id === null)
    return { estado: 'error', error: TEXTOS_DE_EQUIVALENCIAS.inexistente }
  const validacion = validarEquivalencia(entrada.formulario)
  if (!validacion.valido) return { estado: 'invalido', errores: validacion.errores }
  const { datos } = validacion
  if (palabraRepetida(await repositorio.listar(), datos.palabra, id))
    return { estado: 'invalido', errores: { palabra: ERROR_DE_PALABRA_REPETIDA } }
  const escritura =
    id === null ? await repositorio.crear(datos) : await repositorio.guardar(id, datos)
  if (escritura.estado !== 'hecho')
    return estadoDelRechazo(escritura, erroresDelCampo, TEXTOS_DE_EQUIVALENCIAS)
  return { estado: 'guardado', aviso: avisoDeEquivalenciaGuardada(datos, id === null) }
}

// Solo el administrador elimina. El rol sale de la sesión del servidor, nunca del navegador.
export async function eliminarEquivalencia(
  repositorio: RepositorioDeEquivalencias,
  entrada: { id: unknown; rol: Rol },
): Promise<ResultadoDeAccionRapida> {
  if (!puedeEliminarDelCatalogo(entrada.rol)) return { ok: false, error: ERROR_SIN_PERMISO }
  const id = leerId(entrada.id)
  if (id === null) return { ok: false, error: TEXTOS_DE_EQUIVALENCIAS.inexistente }
  const escritura = await repositorio.eliminar(id)
  if (escritura.estado !== 'hecho')
    return { ok: false, error: textoDelRechazo(escritura, TEXTOS_DE_EQUIVALENCIAS) }
  return { ok: true, aviso: avisoDeEquivalenciaEliminada(escritura.palabra) }
}
