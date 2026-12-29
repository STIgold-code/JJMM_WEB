import { REDES_SOCIALES, type RedSocial } from '@/compartido/dominio/configuracion-del-sitio'

import { esObjeto } from './formularios'
import { leerTexto } from './lectura-de-formularios'
import { leerId } from './identificadores'
import { leerVersionDeGlobal } from './version-de-global'

// La forma del formulario de «Datos del estudio» que llega del navegador (`unknown`), sin juzgar
// todavía los valores: textos, imágenes como ids (o `null`), redes y la versión de la global.
export const CAMPOS_DE_TEXTO_DEL_ESTUDIO = [
  'nombreComercial',
  'razonSocial',
  'grupo',
  'lema',
  'correo',
  'celularWhatsApp',
  'celularDeLlamadas',
  'mensajeWhatsApp',
  'textoDelBotonFlotante',
  'seoTitulo',
  'seoDescripcion',
] as const
export type CampoDeTextoDelEstudio = (typeof CAMPOS_DE_TEXTO_DEL_ESTUDIO)[number]

export const CAMPOS_DE_IMAGEN_DEL_ESTUDIO = ['logo', 'sello', 'seoImagen'] as const
export type CampoDeImagenDelEstudio = (typeof CAMPOS_DE_IMAGEN_DEL_ESTUDIO)[number]

export interface RedLeida {
  red: RedSocial
  url: string
}

export type EstudioLeido = Record<CampoDeTextoDelEstudio, string> &
  Record<CampoDeImagenDelEstudio, number | null> & {
    redes: RedLeida[]
    actualizadoEn: string | null
  }

// Más de las que caben en el formulario: un pedido así no se lee.
const TOPE_DE_REDES = 50

const esRed = (valor: unknown): valor is RedSocial => REDES_SOCIALES.some((red) => red === valor)

function leerRed(valor: unknown): RedLeida | null {
  if (!esObjeto(valor) || !esRed(valor.red)) return null
  const url = leerTexto(valor.url)
  return url === null ? null : { red: valor.red, url }
}

function leerRedes(valor: unknown): RedLeida[] | null {
  if (!Array.isArray(valor) || valor.length > TOPE_DE_REDES) return null
  const redes = valor.map(leerRed)
  return redes.every((red) => red !== null) ? redes : null
}

function leerTextos(entrada: Record<string, unknown>) {
  const textos: Partial<Record<CampoDeTextoDelEstudio, string>> = {}
  for (const campo of CAMPOS_DE_TEXTO_DEL_ESTUDIO) {
    const texto = leerTexto(entrada[campo])
    if (texto === null) return null
    textos[campo] = texto
  }
  // `as`: el bucle recorrió todos los campos y no salió antes, así que ninguno falta.
  return textos as Record<CampoDeTextoDelEstudio, string>
}

// `null` (sin imagen) es un valor del formulario; cualquier otra cosa que no sea un id, no.
function leerImagenes(entrada: Record<string, unknown>) {
  const imagenes: Partial<Record<CampoDeImagenDelEstudio, number | null>> = {}
  for (const campo of CAMPOS_DE_IMAGEN_DEL_ESTUDIO) {
    const valor = entrada[campo]
    const id = valor === null ? null : leerId(valor)
    if (valor !== null && id === null) return null
    imagenes[campo] = id
  }
  // `as`: igual que con los textos, el bucle completó todos los campos.
  return imagenes as Record<CampoDeImagenDelEstudio, number | null>
}

export function leerFormularioDelEstudio(entrada: unknown): EstudioLeido | null {
  if (!esObjeto(entrada)) return null
  const textos = leerTextos(entrada)
  const imagenes = leerImagenes(entrada)
  const redes = leerRedes(entrada.redes)
  const actualizadoEn = leerVersionDeGlobal(entrada.actualizadoEn)
  if (!textos || !imagenes || !redes || actualizadoEn === undefined) return null
  return { ...textos, ...imagenes, redes, actualizadoEn }
}
