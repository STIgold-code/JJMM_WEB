import type { Rol } from '@/compartido/dominio/roles'
import { generarSlug } from '@/compartido/dominio/slug'

import { ERROR_DE_FORMULARIO } from '../dominio/formularios'
import { leerTexto } from '../dominio/lectura-de-formularios'
import { leerId } from '../dominio/identificadores'
import {
  type CategoriaDelPanel,
  type ErroresDeTaxonomia,
  type EtiquetaDelPanel,
  mismoNombre,
  motivoParaNoEliminarCategoria,
  puedeEliminarTaxonomias,
  type TaxonomiaValidada,
  type TipoDeTaxonomia,
  validarTaxonomia,
} from '../dominio/taxonomias'
import type { ReferenciasDeUnaVersion } from '../dominio/usos-de-taxonomias'
import { usosDeTaxonomias } from '../dominio/usos-de-taxonomias'
import { ERROR_SIN_PERMISO } from './gestionar-mensajes'
import {
  type EstadoDelGuardado,
  estadoDelRechazo,
  type RechazoDelRepositorio,
  type ResultadoDeAccionRapida,
  textoDelRechazo,
} from './resultados-de-escritura'

export type EscrituraDeTaxonomia =
  { estado: 'hecho'; taxonomia: EtiquetaDelPanel } | RechazoDelRepositorio

// Categorías y etiquetas del blog, con los permisos de la sesión. Las categorías se devuelven
// con color `azul` (no tienen color: así comparten la forma de las etiquetas).
export interface RepositorioDeTaxonomias {
  listar(tipo: TipoDeTaxonomia): Promise<EtiquetaDelPanel[]>
  // Lo que apunta a categorías y etiquetas: la fila principal y el último borrador de cada publicación.
  leerReferencias(): Promise<ReferenciasDeUnaVersion[]>
  crear(tipo: TipoDeTaxonomia, datos: TaxonomiaValidada): Promise<EscrituraDeTaxonomia>
  guardar(
    tipo: TipoDeTaxonomia,
    id: number,
    datos: TaxonomiaValidada,
  ): Promise<EscrituraDeTaxonomia>
  eliminar(tipo: TipoDeTaxonomia, id: number): Promise<EscrituraDeTaxonomia>
}

const NOMBRES = { categoria: 'categoría', etiqueta: 'etiqueta' } as const

const textos = (tipo: TipoDeTaxonomia) => ({
  inexistente: `No encontramos esa ${NOMBRES[tipo]}. Puede que alguien la haya eliminado; recarga la página.`,
  invalido: `No se pudo guardar la ${NOMBRES[tipo]}: algún dato no es válido.`,
})

export const errorDeRepetida = (existente: CategoriaDelPanel): string =>
  `Ya existe «${existente.nombre}» con ese nombre o dirección.`

// Un 400 de Payload en `nombre` o `slug` es un valor repetido (los dos son únicos).
const erroresDelCampo = (campo: string): ErroresDeTaxonomia | undefined =>
  campo === 'nombre' || campo === 'slug' ? { [campo]: 'Ya existe otra con ese valor.' } : undefined

const repetida = (
  todas: readonly EtiquetaDelPanel[],
  datos: TaxonomiaValidada,
  id: number | null,
) =>
  todas.find((t) => t.id !== id && (mismoNombre(t.nombre, datos.nombre) || t.slug === datos.slug))

export type EstadoDelGuardadoDeTaxonomia = EstadoDelGuardado<ErroresDeTaxonomia>

// `id` nulo crea. Un nombre o una dirección que ya usa otra se rechaza junto al campo.
export async function guardarTaxonomia(
  repositorio: RepositorioDeTaxonomias,
  entrada: { tipo: TipoDeTaxonomia; id: unknown; formulario: unknown },
): Promise<EstadoDelGuardadoDeTaxonomia> {
  const { tipo } = entrada
  const id = entrada.id === null ? null : leerId(entrada.id)
  if (entrada.id !== null && id === null)
    return { estado: 'error', error: textos(tipo).inexistente }
  const validacion = validarTaxonomia(tipo, entrada.formulario)
  if (!validacion.valido) return { estado: 'invalido', errores: validacion.errores }
  const otra = repetida(await repositorio.listar(tipo), validacion.datos, id)
  if (otra) return { estado: 'invalido', errores: { nombre: errorDeRepetida(otra) } }
  const escritura =
    id === null
      ? await repositorio.crear(tipo, validacion.datos)
      : await repositorio.guardar(tipo, id, validacion.datos)
  if (escritura.estado !== 'hecho')
    return estadoDelRechazo(escritura, erroresDelCampo, textos(tipo))
  return { estado: 'guardado', aviso: avisoDelGuardado(tipo, id === null) }
}

function avisoDelGuardado(tipo: TipoDeTaxonomia, nueva: boolean) {
  if (!nueva)
    return { titulo: 'Cambios guardados', detalle: 'Sus publicaciones ya la muestran así.' }
  const titulo = tipo === 'categoria' ? 'Categoría creada' : 'Etiqueta creada'
  return { titulo, detalle: 'Ya puedes usarla al escribir una publicación.' }
}

export type ResultadoDeAlta =
  { ok: true; taxonomia: EtiquetaDelPanel; creada: boolean } | { ok: false; error: string }

// Alta desde el editor de una publicación: solo el nombre. Si ya existe una con ese nombre se
// usa esa; si no, se crea con la dirección que sale del nombre (y una etiqueta, en azul).
export async function crearDesdeElEditor(
  repositorio: RepositorioDeTaxonomias,
  entrada: { tipo: TipoDeTaxonomia; nombre: unknown },
): Promise<ResultadoDeAlta> {
  const nombre = leerTexto(entrada.nombre)
  if (nombre === null) return { ok: false, error: ERROR_DE_FORMULARIO }
  const existente = (await repositorio.listar(entrada.tipo)).find((t) =>
    mismoNombre(t.nombre, nombre),
  )
  if (existente) return { ok: true, taxonomia: existente, creada: false }
  return crearNueva(repositorio, entrada.tipo, { nombre, slug: generarSlug(nombre), color: 'azul' })
}

async function crearNueva(
  repositorio: RepositorioDeTaxonomias,
  tipo: TipoDeTaxonomia,
  formulario: object,
): Promise<ResultadoDeAlta> {
  const validacion = validarTaxonomia(tipo, formulario)
  if (!validacion.valido) {
    const { general, nombre, slug } = validacion.errores
    return { ok: false, error: nombre ?? slug ?? general ?? ERROR_DE_FORMULARIO }
  }
  const otra = repetida(await repositorio.listar(tipo), validacion.datos, null)
  if (otra) return { ok: false, error: errorDeRepetida(otra) }
  const escritura = await repositorio.crear(tipo, validacion.datos)
  if (escritura.estado !== 'hecho')
    return { ok: false, error: textoDelRechazo(escritura, textos(tipo)) }
  return { ok: true, taxonomia: escritura.taxonomia, creada: true }
}

// Solo el administrador elimina. Una categoría en uso no se borra (la relación es obligatoria);
// una etiqueta en uso sí: se quita de esas publicaciones (la base borra la relación).
export async function eliminarTaxonomia(
  repositorio: RepositorioDeTaxonomias,
  entrada: { tipo: TipoDeTaxonomia; id: unknown; rol: Rol },
): Promise<ResultadoDeAccionRapida> {
  const { tipo } = entrada
  if (!puedeEliminarTaxonomias(entrada.rol)) return { ok: false, error: ERROR_SIN_PERMISO }
  const id = leerId(entrada.id)
  if (id === null) return { ok: false, error: textos(tipo).inexistente }
  if (tipo === 'categoria') {
    const usos = usosDeTaxonomias(await repositorio.leerReferencias()).categorias.get(id) ?? 0
    const motivo = motivoParaNoEliminarCategoria(usos)
    if (motivo) return { ok: false, error: motivo }
  }
  const escritura = await repositorio.eliminar(tipo, id)
  if (escritura.estado !== 'hecho')
    return { ok: false, error: textoDelRechazo(escritura, textos(tipo)) }
  const titulo = tipo === 'categoria' ? 'Categoría eliminada' : 'Etiqueta eliminada'
  return { ok: true, aviso: { titulo, detalle: `Se borró «${escritura.taxonomia.nombre}».` } }
}
