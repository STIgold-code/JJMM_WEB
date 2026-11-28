import type { RedSocial } from '@/compartido/dominio/configuracion-del-sitio'

import { OPCIONES_DE_REDES } from './datos-del-estudio'
import { agregarFila } from './filas-editables'
import type {
  CampoDeImagenDelEstudio,
  CampoDeTextoDelEstudio,
  RedLeida,
} from './lectura-de-datos-del-estudio'
import type { ImagenElegida } from './selector-de-imagen'
import {
  ERROR_DE_RED_REPETIDA,
  type ErroresDelEstudio,
  redesRepetidas,
} from './validacion-de-datos-del-estudio'

// Formulario de «Datos del estudio», tal como se escribe (el servidor recorta y valida). Una
// global que nunca se guardó llega con textos vacíos y sin imágenes.
export type EstudioGuardado = Record<CampoDeTextoDelEstudio, string> &
  Record<CampoDeImagenDelEstudio, ImagenElegida | null> & { redes: RedLeida[] }

// Cada red lleva una `clave` estable para la lista de React; no se guarda.
export interface RedDelFormulario extends RedLeida {
  clave: number
}

export type FormularioDelEstudio = Omit<EstudioGuardado, 'redes'> & { redes: RedDelFormulario[] }

export const formularioDelEstudio = (guardado: EstudioGuardado): FormularioDelEstudio => ({
  ...guardado,
  redes: guardado.redes.map((red, indice) => ({ ...red, clave: indice + 1 })),
})

// «Agregar red» propone la primera red que todavía no está (o Facebook, si están todas).
export function agregarRed(formulario: FormularioDelEstudio): FormularioDelEstudio {
  const usadas = new Set(formulario.redes.map((r) => r.red))
  const libre: RedSocial =
    OPCIONES_DE_REDES.find((opcion) => !usadas.has(opcion.valor))?.valor ?? 'facebook'
  return {
    ...formulario,
    redes: agregarFila(formulario.redes, (clave) => ({ clave, red: libre, url: '' })),
  }
}

// Lo que el navegador manda a la acción: las imágenes como ids, las redes sin su clave y la
// versión de la global que se cargó.
export function formularioDelEstudioParaGuardar(
  formulario: FormularioDelEstudio,
  actualizadoEn: string | null,
) {
  const { logo, sello, seoImagen, redes, ...textos } = formulario
  return {
    ...textos,
    logo: logo?.id ?? null,
    sello: sello?.id ?? null,
    seoImagen: seoImagen?.id ?? null,
    redes: redes.map(({ red, url }) => ({ red, url })),
    actualizadoEn,
  }
}

// Valor que se guardaría: textos recortados, ids de las imágenes y redes en su orden.
function claveDelEstudio(formulario: FormularioDelEstudio): string {
  const { redes, ...resto } = formularioDelEstudioParaGuardar(formulario, null)
  const textos = Object.entries(resto).map(([campo, valor]) => [
    campo,
    typeof valor === 'string' ? valor.trim() : valor,
  ])
  return JSON.stringify([textos, redes.map(({ red, url }) => [red, url.trim()])])
}

// «Guardar cambios» se activa solo si lo que se guardaría difiere de lo guardado.
export function hayCambiosEnElEstudio(
  original: FormularioDelEstudio,
  actual: FormularioDelEstudio,
): boolean {
  return claveDelEstudio(original) !== claveDelEstudio(actual)
}

// Una red repetida se marca mientras se elige (como la maqueta). El servidor vuelve a validar todo.
export function erroresEnVivoDelEstudio({ redes }: FormularioDelEstudio): ErroresDelEstudio {
  const repetidas = redesRepetidas(redes)
  if (repetidas.length === 0) return {}
  return {
    red: Object.fromEntries(
      repetidas.map((posicion) => [posicion, { red: ERROR_DE_RED_REPETIDA }]),
    ),
  }
}
