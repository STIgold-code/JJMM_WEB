import {
  AVISO_DEL_ESTUDIO,
  ERROR_DATOS_DEL_ESTUDIO,
  ERROR_ESTUDIO_CAMBIADO,
} from '../dominio/datos-del-estudio'
import { ERROR_IMAGEN_INEXISTENTE } from '../dominio/errores-del-carrusel'
import type {
  CampoDeImagenDelEstudio,
  CampoDeTextoDelEstudio,
} from '../dominio/lectura-de-datos-del-estudio'
import { ERROR_DE_CELULAR, ERROR_DE_CORREO } from '../dominio/respuesta-al-mensaje'
import {
  type DatosDelEstudioValidados,
  ERROR_DE_URL_DE_RED,
  type ErroresDelEstudio,
  erroresDeImagenesDelEstudio,
  idsDeImagenesDelEstudio,
  validarDatosDelEstudio,
} from '../dominio/validacion-de-datos-del-estudio'
import {
  type EstadoDelGuardadoDeGlobal,
  estadoDeLaGlobal,
  type ResultadoDeGlobal,
} from './escritura-de-globales'

// Guardar «Datos del estudio» (global `configuracion-del-sitio`). Todo llega del navegador como
// `unknown` y se valida aquí; las imágenes tienen que existir y ser imágenes. El repositorio parte
// de lo guardado, rechaza un formulario viejo y escribe una sola vez.
export interface RepositorioDeEscrituraDelEstudio {
  // Las imágenes de `ids` que existen y la cuenta puede leer.
  imagenesExistentes(ids: readonly number[]): Promise<ReadonlySet<number>>
  actualizar(datos: DatosDelEstudioValidados): Promise<ResultadoDeGlobal>
}

export type EstadoDelGuardadoDelEstudio = EstadoDelGuardadoDeGlobal<ErroresDelEstudio>

// Las rutas con las que Payload nombra los campos rechazados (`marca.logo`, `seo.titulo`…).
type CampoDelEstudio = CampoDeTextoDelEstudio | CampoDeImagenDelEstudio

const CAMPOS_DE_PAYLOAD: Readonly<Record<string, CampoDelEstudio>> = {
  'marca.nombreComercial': 'nombreComercial',
  'marca.razonSocial': 'razonSocial',
  'marca.grupo': 'grupo',
  'marca.lema': 'lema',
  'marca.logo': 'logo',
  'marca.sello': 'sello',
  'contacto.correo': 'correo',
  'contacto.celularWhatsApp': 'celularWhatsApp',
  'contacto.celularDeLlamadas': 'celularDeLlamadas',
  'contacto.mensajeWhatsApp': 'mensajeWhatsApp',
  'contacto.textoDelBotonFlotante': 'textoDelBotonFlotante',
  'seo.titulo': 'seoTitulo',
  'seo.descripcion': 'seoDescripcion',
  'seo.imagen': 'seoImagen',
}

const REVISA = 'Revisa este dato: no se pudo guardar así.'
const MENSAJES: Partial<Record<CampoDelEstudio, string>> = {
  correo: ERROR_DE_CORREO,
  celularWhatsApp: ERROR_DE_CELULAR,
  celularDeLlamadas: ERROR_DE_CELULAR,
  logo: ERROR_IMAGEN_INEXISTENTE,
  sello: ERROR_IMAGEN_INEXISTENTE,
  seoImagen: ERROR_IMAGEN_INEXISTENTE,
}

const RED = /^redesSociales\.(\d+)\.(red|url)$/

function anotarRed(errores: ErroresDelEstudio, posicion: number, campo: string | undefined) {
  const error = campo === 'url' ? { url: ERROR_DE_URL_DE_RED } : { red: REVISA }
  errores.red = { ...errores.red, [posicion]: { ...errores.red?.[posicion], ...error } }
}

// Cada ruta rechazada, a su campo del formulario (también dentro de los grupos y de las redes).
function erroresDeCampos(campos: readonly string[]): ErroresDelEstudio | null {
  const errores: ErroresDelEstudio = {}
  for (const campo of campos) {
    const red = RED.exec(campo)
    const propio = CAMPOS_DE_PAYLOAD[campo]
    if (red?.[1]) anotarRed(errores, Number(red[1]), red[2])
    else if (propio) errores[propio] = MENSAJES[propio] ?? REVISA
  }
  return Object.keys(errores).length > 0 ? errores : null
}

const TEXTOS = {
  aviso: AVISO_DEL_ESTUDIO,
  desactualizada: { general: ERROR_ESTUDIO_CAMBIADO, desactualizada: true },
  invalido: ERROR_DATOS_DEL_ESTUDIO,
  erroresDeCampos,
} as const

export async function guardarDatosDelEstudio(
  repositorio: RepositorioDeEscrituraDelEstudio,
  formulario: unknown,
): Promise<EstadoDelGuardadoDelEstudio> {
  const validacion = validarDatosDelEstudio(formulario)
  if (!validacion.valido) return { estado: 'invalido', errores: validacion.errores }
  const { datos } = validacion
  const existentes = await repositorio.imagenesExistentes(idsDeImagenesDelEstudio(datos))
  const faltantes = erroresDeImagenesDelEstudio(datos, existentes)
  if (faltantes) return { estado: 'invalido', errores: faltantes }
  return estadoDeLaGlobal<ErroresDelEstudio>(await repositorio.actualizar(datos), TEXTOS)
}
