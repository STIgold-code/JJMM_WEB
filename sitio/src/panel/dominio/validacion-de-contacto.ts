import type { ErroresDeSeccion } from './errores-de-seccion'
import { leerTexto, soloConError } from './lectura-de-formularios'
import { leerId } from './identificadores'
import { errorObligatorio, errorOpcional } from './validacion-de-textos'

// «Contáctanos»: los textos del formulario con sus opciones (al menos una, como el bloque) y los
// de los botones de cada sede, con la foto del mapa (opcional).
export interface ContactoValidado {
  tipo: 'contacto'
  formulario: {
    titulo: string
    texto: string | null
    textoDelBoton: string
    opcionesDeServicio: string[]
  }
  canales: { comoLlegar: string | null; botonDelMapa: string | null; fotoDelMapa: number | null }
}

export const LARGOS_DE_CONTACTO = {
  formularioTitulo: 200,
  formularioTexto: 500,
  formularioBoton: 60,
  comoLlegar: 60,
  botonDelMapa: 60,
  opcion: 100,
} as const
export const MAXIMO_DE_OPCIONES = 12

const CAMPOS = [
  'formularioTitulo',
  'formularioTexto',
  'formularioBoton',
  'comoLlegar',
  'botonDelMapa',
] as const
type Textos = Record<(typeof CAMPOS)[number], string>

function leerTextos(entrada: Record<string, unknown>): Textos | null {
  const textos: Partial<Textos> = {}
  for (const campo of CAMPOS) {
    const texto = leerTexto(entrada[campo])
    if (texto === null) return null
    textos[campo] = texto
  }
  // Cada campo de `CAMPOS` se asignó arriba con un texto: el objeto está completo.
  return textos as Textos
}

function leerOpciones(valor: unknown): string[] | null {
  if (!Array.isArray(valor)) return null
  const opciones = valor.map(leerTexto)
  return opciones.every((o): o is string => o !== null) ? opciones : null
}

// `undefined`: no es una imagen (dato hostil). `null`: sin foto.
const leerFoto = (valor: unknown): number | null | undefined =>
  valor === null ? null : (leerId(valor) ?? undefined)

function erroresDeOpciones(opciones: readonly string[]): ErroresDeSeccion {
  if (opciones.length === 0) return { opciones: 'Deja al menos una opción: el formulario la pide.' }
  if (opciones.length > MAXIMO_DE_OPCIONES)
    return { opciones: `Usa hasta ${MAXIMO_DE_OPCIONES} opciones.` }
  const opcion: Record<number, string> = {}
  opciones.forEach((texto, indice) => {
    const error = errorObligatorio(texto, 'Escribe la opción o quítala.', LARGOS_DE_CONTACTO.opcion)
    if (error) opcion[indice] = error
  })
  return Object.keys(opcion).length > 0 ? { opcion } : {}
}

const erroresDeTextos = (t: Textos) =>
  soloConError({
    formularioTitulo: errorObligatorio(
      t.formularioTitulo,
      'Escribe el título del formulario.',
      LARGOS_DE_CONTACTO.formularioTitulo,
    ),
    formularioTexto: errorOpcional(t.formularioTexto, LARGOS_DE_CONTACTO.formularioTexto),
    formularioBoton: errorObligatorio(
      t.formularioBoton,
      'Escribe el texto del botón.',
      LARGOS_DE_CONTACTO.formularioBoton,
    ),
    comoLlegar: errorOpcional(t.comoLlegar, LARGOS_DE_CONTACTO.comoLlegar),
    botonDelMapa: errorOpcional(t.botonDelMapa, LARGOS_DE_CONTACTO.botonDelMapa),
  })

export type ValidacionDeContacto =
  { valido: true; datos: ContactoValidado } | { valido: false; errores: ErroresDeSeccion }

// `null` si no tiene la forma del formulario.
export function validarContacto(entrada: Record<string, unknown>): ValidacionDeContacto | null {
  const textos = leerTextos(entrada)
  const opciones = leerOpciones(entrada.opciones)
  const foto = leerFoto(entrada.fotoDelMapa)
  if (!textos || !opciones || foto === undefined) return null
  const errores = { ...erroresDeTextos(textos), ...erroresDeOpciones(opciones) }
  if (Object.keys(errores).length > 0) return { valido: false, errores }
  const datos: ContactoValidado = {
    tipo: 'contacto',
    formulario: {
      titulo: textos.formularioTitulo,
      texto: textos.formularioTexto || null,
      textoDelBoton: textos.formularioBoton,
      opcionesDeServicio: opciones,
    },
    canales: {
      comoLlegar: textos.comoLlegar || null,
      botonDelMapa: textos.botonDelMapa || null,
      fotoDelMapa: foto,
    },
  }
  return { valido: true, datos }
}
