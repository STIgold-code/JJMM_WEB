import type { CampoDeCifra, ErroresDeSeccion } from './errores-de-seccion'
import { esObjeto } from './formularios'
import { leerTexto, soloConError } from './lectura-de-formularios'
import { normalizarParrafos, type Parrafo, textoDeLosParrafos } from './texto-enriquecido'
import { errorObligatorio, errorOpcional } from './validacion-de-textos'

// «Quiénes somos»: las cifras (filas de `cifras`) y la presentación (párrafos con partes
// resaltadas, que el adaptador convierte al formato del campo richText).
export interface CifraValidada {
  prefijo: string | null
  valor: number
  sufijo: string | null
  descripcion: string
}

export const MAXIMO_DE_CIFRAS = 8
export const MAXIMO_DE_PARRAFOS = 20
export const LARGO_MAXIMO_DE_LA_PRESENTACION = 3000
export const LARGOS_DE_CIFRA = { prefijo: 40, valor: 9, sufijo: 40, descripcion: 200 } as const

export const ERROR_DE_VALOR_DE_CIFRA = 'Escribe un número entero, por ejemplo 100.'
export const ERROR_SIN_PRESENTACION = 'Escribe la presentación del estudio.'
const ERROR_DESCRIPCION_VACIA = 'Escribe qué cuenta esta cifra.'
const SOLO_DIGITOS = /^\d{1,9}$/

type CifraLeida = Record<CampoDeCifra, string>

function leerCifra(valor: unknown): CifraLeida | null {
  if (!esObjeto(valor)) return null
  const textos = [valor.prefijo, valor.valor, valor.sufijo, valor.descripcion].map(leerTexto)
  const [prefijo, numero, sufijo, descripcion] = textos
  if (prefijo == null || numero == null || sufijo == null || descripcion == null) return null
  return { prefijo, valor: numero, sufijo, descripcion }
}

const erroresDeCifra = (cifra: CifraLeida) =>
  soloConError({
    prefijo: errorOpcional(cifra.prefijo, LARGOS_DE_CIFRA.prefijo),
    valor: SOLO_DIGITOS.test(cifra.valor) ? null : ERROR_DE_VALOR_DE_CIFRA,
    sufijo: errorOpcional(cifra.sufijo, LARGOS_DE_CIFRA.sufijo),
    descripcion: errorObligatorio(
      cifra.descripcion,
      ERROR_DESCRIPCION_VACIA,
      LARGOS_DE_CIFRA.descripcion,
    ),
  })

type ResultadoDeCifras =
  { cifras: CifraValidada[] } | { errores: Pick<ErroresDeSeccion, 'cifras' | 'cifra'> }

export function validarCifras(valor: unknown): ResultadoDeCifras | null {
  if (!Array.isArray(valor)) return null
  if (valor.length > MAXIMO_DE_CIFRAS)
    return { errores: { cifras: `Usa hasta ${MAXIMO_DE_CIFRAS} cifras.` } }
  const leidas = valor.map(leerCifra)
  if (!leidas.every((c): c is CifraLeida => c !== null)) return null
  const cifra: NonNullable<ErroresDeSeccion['cifra']> = {}
  leidas.forEach((leida, indice) => {
    const errores = erroresDeCifra(leida)
    if (Object.keys(errores).length > 0) cifra[indice] = errores
  })
  if (Object.keys(cifra).length > 0) return { errores: { cifra } }
  return {
    cifras: leidas.map((c) => ({
      prefijo: c.prefijo || null,
      valor: Number(c.valor),
      sufijo: c.sufijo || null,
      descripcion: c.descripcion,
    })),
  }
}

function leerSegmento(valor: unknown) {
  if (!esObjeto(valor) || typeof valor.texto !== 'string' || typeof valor.resaltado !== 'boolean')
    return null
  return { texto: valor.texto.replace(/\r\n?/g, '\n'), resaltado: valor.resaltado }
}

function leerParrafos(valor: unknown): Parrafo[] | null {
  if (!Array.isArray(valor) || valor.length > MAXIMO_DE_PARRAFOS * 4) return null
  const parrafos = valor.map((parrafo: unknown) => {
    if (!Array.isArray(parrafo)) return null
    const segmentos = parrafo.map(leerSegmento)
    return segmentos.every((s) => s !== null) ? segmentos : null
  })
  return parrafos.every((p) => p !== null) ? normalizarParrafos(parrafos) : null
}

// `parrafos: null`: el formulario no toca la presentación (la guardada no se puede editar en el
// panel) y el servidor conserva la que hay.
type ResultadoDePresentacion = { parrafos: Parrafo[] | null } | { error: string }

// `null` si no tiene forma de párrafos. Al menos un párrafo con texto (el campo es obligatorio).
export function validarPresentacion(valor: unknown): ResultadoDePresentacion | null {
  if (valor === null) return { parrafos: null }
  const parrafos = leerParrafos(valor)
  if (!parrafos) return null
  if (parrafos.length === 0) return { error: ERROR_SIN_PRESENTACION }
  if (parrafos.length > MAXIMO_DE_PARRAFOS)
    return { error: `Usa hasta ${MAXIMO_DE_PARRAFOS} párrafos.` }
  if (textoDeLosParrafos(parrafos).length > LARGO_MAXIMO_DE_LA_PRESENTACION)
    return { error: `Es demasiado larga: usa hasta ${LARGO_MAXIMO_DE_LA_PRESENTACION} caracteres.` }
  return { parrafos }
}
