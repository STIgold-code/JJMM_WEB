import type { RedSocial } from '@/compartido/dominio/configuracion-del-sitio'

import type { Aviso } from './respuesta-al-mensaje'
import { RUTA_DEL_INICIO } from './rutas-del-panel'

// «Datos del estudio» (global `configuracion-del-sitio`), solo del administrador: marca, contacto,
// redes sociales y lo que muestra Google por defecto. Lo usa todo el sitio (cabecera, pie, botones
// de WhatsApp, metadatos y datos estructurados).
export const RUTA_DE_DATOS_DEL_ESTUDIO = `${RUTA_DEL_INICIO}/datos-del-estudio`

// Los nombres de la global, en el orden de sus opciones.
export const OPCIONES_DE_REDES: readonly { valor: RedSocial; texto: string }[] = [
  { valor: 'facebook', texto: 'Facebook' },
  { valor: 'x', texto: 'X (Twitter)' },
  { valor: 'youtube', texto: 'YouTube' },
  { valor: 'instagram', texto: 'Instagram' },
  { valor: 'tiktok', texto: 'TikTok' },
  { valor: 'linkedin', texto: 'LinkedIn' },
]

export const nombreDeLaRed = (red: RedSocial): string =>
  OPCIONES_DE_REDES.find((opcion) => opcion.valor === red)?.texto ?? red

// Una red por cada opción de la global.
export const MAXIMO_DE_REDES = OPCIONES_DE_REDES.length

// Topes de los textos. La descripción es el `maxLength` de la global; los demás, contra entradas
// desmedidas (ninguno real se les acerca).
export const LARGOS_DEL_ESTUDIO = {
  nombreComercial: 200,
  razonSocial: 200,
  grupo: 200,
  lema: 300,
  mensajeWhatsApp: 400,
  textoDelBotonFlotante: 40,
  seoTitulo: 200,
  seoDescripcion: 160,
  url: 500,
} as const

export const AVISO_DEL_ESTUDIO: Aviso = {
  titulo: 'Datos guardados',
  detalle: 'La cabecera, el pie y los botones de WhatsApp ya muestran los cambios.',
}

export const ERROR_ESTUDIO_CAMBIADO =
  'Alguien guardó cambios en los datos del estudio mientras editabas. Recarga la página para ver lo último; tus cambios no se guardaron.'
export const ERROR_DATOS_DEL_ESTUDIO =
  'No se pudo guardar: algún dato del estudio no es válido. Revisa los campos e inténtalo de nuevo.'
