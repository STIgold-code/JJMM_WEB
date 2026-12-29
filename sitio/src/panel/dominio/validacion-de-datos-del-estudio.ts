import { esCelularPeruano } from '@/compartido/dominio/celular'
import { formatearCelular } from '@/compartido/dominio/enlaces-de-contacto'

import { LARGOS_DEL_ESTUDIO } from './datos-del-estudio'
import { ERROR_IMAGEN_INEXISTENTE } from './errores-del-carrusel'
import { ERROR_DE_FORMULARIO } from './formularios'
import { textoDemasiadoLargo } from './lectura-de-formularios'
import {
  CAMPOS_DE_IMAGEN_DEL_ESTUDIO,
  CAMPOS_DE_TEXTO_DEL_ESTUDIO,
  type CampoDeImagenDelEstudio,
  type CampoDeTextoDelEstudio,
  type EstudioLeido,
  leerFormularioDelEstudio,
  type RedLeida,
} from './lectura-de-datos-del-estudio'
import { ERROR_DE_CELULAR, ERROR_DE_CORREO, esCorreoValido } from './respuesta-al-mensaje'
import { type ErroresDeRedes, erroresDeRedes } from './validacion-de-redes-del-estudio'

// Validación en el servidor de «Datos del estudio». Aplica las reglas de la global
// `configuracion-del-sitio` (obligatorios, solo celulares —nunca fijos, S9—, correo como el `email`
// de Payload, redes https, descripción de hasta 160) y las del sitio: si falta un dato obligatorio
// de la marca, el contacto o el SEO, el sitio deja de dibujar su cabecera, su pie y sus botones
// (`mapearConfiguracion` devuelve null), así que nada de eso se puede vaciar.
export interface ErroresDelEstudio
  extends
    Partial<Record<CampoDeTextoDelEstudio | CampoDeImagenDelEstudio, string>>,
    ErroresDeRedes {
  general?: string
  // Otra persona guardó los datos mientras tanto: hay que recargar la página.
  desactualizada?: true
}

export interface DatosDelEstudioValidados {
  actualizadoEn: string | null
  marca: {
    nombreComercial: string
    razonSocial: string
    grupo: string | null
    lema: string | null
    logo: number
    sello: number | null
  }
  contacto: {
    correo: string
    celularWhatsApp: string
    celularDeLlamadas: string
    mensajeWhatsApp: string
    textoDelBotonFlotante: string
  }
  redes: RedLeida[]
  seo: { titulo: string; descripcion: string; imagen: number | null }
}

export const ERROR_DE_LOGO_DEL_ESTUDIO =
  'Elige o sube el logotipo: va en la cabecera y en el pie del sitio.'
export {
  ERROR_DE_RED_REPETIDA,
  ERROR_DE_URL_DE_RED,
  redesRepetidas,
} from './validacion-de-redes-del-estudio'

const OBLIGATORIOS: Partial<Record<CampoDeTextoDelEstudio, string>> = {
  nombreComercial: 'Escribe el nombre comercial del estudio.',
  razonSocial: 'Escribe la razón social.',
  correo: 'Escribe el correo general.',
  celularWhatsApp: 'Escribe el celular de WhatsApp.',
  celularDeLlamadas: 'Escribe el celular para llamadas.',
  mensajeWhatsApp: 'Escribe el mensaje con el que se abre el chat.',
  textoDelBotonFlotante: 'Escribe el texto del botón flotante.',
  seoTitulo: 'Escribe el título por defecto.',
  seoDescripcion: 'Escribe la descripción por defecto.',
}
const LARGOS: Partial<Record<CampoDeTextoDelEstudio, number>> = LARGOS_DEL_ESTUDIO
const CELULARES: readonly CampoDeTextoDelEstudio[] = ['celularWhatsApp', 'celularDeLlamadas']

function errorDelTexto(campo: CampoDeTextoDelEstudio, valor: string): string | null {
  if (valor === '') return OBLIGATORIOS[campo] ?? null
  if (campo === 'correo') return esCorreoValido(valor) ? null : ERROR_DE_CORREO
  if (CELULARES.includes(campo)) return esCelularPeruano(valor) ? null : ERROR_DE_CELULAR
  const largo = LARGOS[campo]
  return largo !== undefined && valor.length > largo ? textoDemasiadoLargo(largo) : null
}

function erroresDelEstudio(leido: EstudioLeido): ErroresDelEstudio {
  const errores: ErroresDelEstudio = {}
  for (const campo of CAMPOS_DE_TEXTO_DEL_ESTUDIO) {
    const error = errorDelTexto(campo, leido[campo])
    if (error) errores[campo] = error
  }
  if (leido.logo === null) errores.logo = ERROR_DE_LOGO_DEL_ESTUDIO
  return { ...errores, ...erroresDeRedes(leido.redes) }
}

function aDatos(leido: EstudioLeido, logo: number): DatosDelEstudioValidados {
  return {
    actualizadoEn: leido.actualizadoEn,
    marca: {
      nombreComercial: leido.nombreComercial,
      razonSocial: leido.razonSocial,
      grupo: leido.grupo || null,
      lema: leido.lema || null,
      logo,
      sello: leido.sello,
    },
    contacto: {
      correo: leido.correo,
      celularWhatsApp: formatearCelular(leido.celularWhatsApp),
      celularDeLlamadas: formatearCelular(leido.celularDeLlamadas),
      mensajeWhatsApp: leido.mensajeWhatsApp,
      textoDelBotonFlotante: leido.textoDelBotonFlotante,
    },
    redes: leido.redes,
    seo: { titulo: leido.seoTitulo, descripcion: leido.seoDescripcion, imagen: leido.seoImagen },
  }
}

export function validarDatosDelEstudio(
  entrada: unknown,
):
  | { valido: true; datos: DatosDelEstudioValidados }
  | { valido: false; errores: ErroresDelEstudio } {
  const leido = leerFormularioDelEstudio(entrada)
  if (!leido) return { valido: false, errores: { general: ERROR_DE_FORMULARIO } }
  const errores = erroresDelEstudio(leido)
  if (Object.keys(errores).length > 0 || leido.logo === null) return { valido: false, errores }
  return { valido: true, datos: aDatos(leido, leido.logo) }
}

const imagenesDe = (
  datos: DatosDelEstudioValidados,
): Record<CampoDeImagenDelEstudio, number | null> => ({
  logo: datos.marca.logo,
  sello: datos.marca.sello,
  seoImagen: datos.seo.imagen,
})

export function idsDeImagenesDelEstudio(datos: DatosDelEstudioValidados): number[] {
  const imagenes = imagenesDe(datos)
  return CAMPOS_DE_IMAGEN_DEL_ESTUDIO.flatMap((campo) => imagenes[campo] ?? [])
}

// Las imágenes elegidas que ya no existen (o no son imágenes); `null` si están todas.
export function erroresDeImagenesDelEstudio(
  datos: DatosDelEstudioValidados,
  existentes: ReadonlySet<number>,
): ErroresDelEstudio | null {
  const imagenes = imagenesDe(datos)
  const errores: ErroresDelEstudio = {}
  for (const campo of CAMPOS_DE_IMAGEN_DEL_ESTUDIO) {
    const id = imagenes[campo]
    if (id !== null && !existentes.has(id)) errores[campo] = ERROR_IMAGEN_INEXISTENTE
  }
  return Object.keys(errores).length > 0 ? errores : null
}
