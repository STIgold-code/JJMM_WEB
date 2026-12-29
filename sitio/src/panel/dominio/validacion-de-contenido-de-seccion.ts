import { contieneMonto, MENSAJE_SIN_MONTOS } from '@/modulos/planes/dominio/inclusion-de-plan'

import type { ErroresDeSeccion } from './errores-de-seccion'
import { ERROR_DE_FORMULARIO } from './formularios'
import { leerTexto, soloConError } from './lectura-de-formularios'
import { leerId } from './identificadores'
import type { TipoDeSeccionEditable } from './seccion-del-inicio'
import type { Parrafo } from './texto-enriquecido'
import { type ContactoValidado, validarContacto } from './validacion-de-contacto'
import {
  type CifraValidada,
  validarCifras,
  validarPresentacion,
} from './validacion-de-quienes-somos'
import { errorObligatorio, errorOpcional } from './validacion-de-textos'

// Lo propio de cada tipo de sección, ya validado. Las imágenes son ids que el caso de uso
// comprueba antes de escribir.
export type ContenidoValidado =
  // `presentacion` nula: se conserva la guardada tal cual.
  | { tipo: 'quienes-somos'; cifras: CifraValidada[]; presentacion: Parrafo[] | null }
  | { tipo: 'servicios'; imagenDeLaRueda: number; textoDelBoton: string }
  | {
      tipo: 'planes'
      encabezadoDeCaracteristicas: string
      textoDelBoton: string
      notaAlPie: string | null
    }
  | { tipo: 'por-que-elegirnos' }
  | { tipo: 'clientes' }
  | ContactoValidado

type Resultado =
  { valido: true; datos: ContenidoValidado } | { valido: false; errores: ErroresDeSeccion }

type Entrada = Record<string, unknown>
// Los textos del encabezado, ya leídos (los planes no admiten montos en ninguno).
interface Encabezado {
  titulo: string
  bajada: string
}

export const LARGOS_DE_CONTENIDO = { boton: 60, encabezado: 60, nota: 200 } as const
const ERROR_BOTON_VACIO = 'Escribe el texto del botón.'
const FALLA: Resultado = { valido: false, errores: { general: ERROR_DE_FORMULARIO } }

function conErrores(errores: ErroresDeSeccion, datos: ContenidoValidado): Resultado {
  return Object.keys(errores).length > 0 ? { valido: false, errores } : { valido: true, datos }
}

function quienesSomos(entrada: Entrada): Resultado {
  const cifras = validarCifras(entrada.cifras)
  const presentacion = validarPresentacion(entrada.presentacion)
  if (!cifras || !presentacion) return FALLA
  if ('cifras' in cifras && 'parrafos' in presentacion)
    return {
      valido: true,
      datos: { tipo: 'quienes-somos', cifras: cifras.cifras, presentacion: presentacion.parrafos },
    }
  const errores = {
    ...('errores' in cifras ? cifras.errores : {}),
    ...('error' in presentacion ? { presentacion: presentacion.error } : {}),
  }
  return { valido: false, errores }
}

function servicios(entrada: Entrada): Resultado {
  const boton = leerTexto(entrada.textoDelBoton)
  const imagen = leerId(entrada.imagenDeLaRueda)
  if (boton === null || (entrada.imagenDeLaRueda !== null && imagen === null)) return FALLA
  const errores = soloConError({
    imagenDeLaRueda: imagen === null ? 'Elige la imagen de la rueda.' : null,
    textoDelBoton: errorObligatorio(boton, ERROR_BOTON_VACIO, LARGOS_DE_CONTENIDO.boton),
  })
  if (imagen === null) return { valido: false, errores }
  return conErrores(errores, { tipo: 'servicios', imagenDeLaRueda: imagen, textoDelBoton: boton })
}

// Ningún texto de «Nuestros planes» publica montos (S9): los precios se muestran «Consultar».
const sinMontos = (texto: string, error: string | null = null) =>
  error ?? (contieneMonto(texto) ? MENSAJE_SIN_MONTOS : null)

function planes(entrada: Entrada, { titulo, bajada }: Encabezado): Resultado {
  const textos = [entrada.encabezadoDeCaracteristicas, entrada.textoDelBoton, entrada.notaAlPie]
  const [encabezado, boton, nota] = textos.map(leerTexto)
  if (encabezado == null || boton == null || nota == null) return FALLA
  const {
    boton: largoDelBoton,
    encabezado: largoDelEncabezado,
    nota: largoDeLaNota,
  } = LARGOS_DE_CONTENIDO
  const vacio = 'Escribe el encabezado de la columna.'
  const errores = soloConError({
    titulo: sinMontos(titulo),
    bajada: sinMontos(bajada),
    encabezadoDeCaracteristicas: sinMontos(
      encabezado,
      errorObligatorio(encabezado, vacio, largoDelEncabezado),
    ),
    textoDelBoton: sinMontos(boton, errorObligatorio(boton, ERROR_BOTON_VACIO, largoDelBoton)),
    notaAlPie: sinMontos(nota, errorOpcional(nota, largoDeLaNota)),
  })
  const datos = { encabezadoDeCaracteristicas: encabezado, textoDelBoton: boton }
  return conErrores(errores, { tipo: 'planes', ...datos, notaAlPie: nota || null })
}

function contacto(entrada: Entrada): Resultado {
  return validarContacto(entrada) ?? FALLA
}

// Lo propio del tipo de la sección; los textos del encabezado se validan aparte.
export function validarContenido(
  tipo: TipoDeSeccionEditable,
  entrada: Entrada,
  encabezado: Encabezado,
): Resultado {
  if (tipo === 'quienes-somos') return quienesSomos(entrada)
  if (tipo === 'servicios') return servicios(entrada)
  if (tipo === 'planes') return planes(entrada, encabezado)
  if (tipo === 'contacto') return contacto(entrada)
  return { valido: true, datos: { tipo } }
}
