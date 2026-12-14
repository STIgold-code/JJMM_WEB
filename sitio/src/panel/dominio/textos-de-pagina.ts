import { accionesDelBlogVacio } from '@/modulos/blog/dominio/presentacion-del-listado'

import type { Aviso } from './respuesta-al-mensaje'

// «Textos de la página» de /guia (global `guia-de-clientes`) y /blog (global `pagina-del-blog`):
// sus títulos e introducción y lo que muestra Google. Se editan en un panel lateral (maqueta
// aprobada) con solo los campos reales de cada global.
export const PAGINAS_CON_TEXTOS = ['guia', 'blog'] as const
export type PaginaConTextos = (typeof PAGINAS_CON_TEXTOS)[number]

export const esPaginaConTextos = (valor: unknown): valor is PaginaConTextos =>
  PAGINAS_CON_TEXTOS.some((pagina) => pagina === valor)

export interface CampoDeTextos {
  nombre: string
  etiqueta: string
  obligatorio: boolean
  maximo: number
  varias: boolean
  // Dónde aparece en el sitio, si no es evidente.
  ayuda?: string
}

interface DescripcionDePagina {
  ruta: string
  titulo: string
  descripcion: string
  campos: readonly CampoDeTextos[]
  aviso: Aviso
}

const campo = (nombre: string, etiqueta: string, obligatorio = true): CampoDeTextos => ({
  nombre,
  etiqueta,
  obligatorio,
  maximo: 200,
  varias: false,
})
const INTRODUCCION: CampoDeTextos = {
  nombre: 'introduccion',
  etiqueta: 'Introducción',
  obligatorio: false,
  maximo: 1000,
  varias: true,
}

export const PAGINAS: Readonly<Record<PaginaConTextos, DescripcionDePagina>> = {
  guia: {
    ruta: '/guia',
    titulo: 'Textos de la página de la guía',
    descripcion: 'El encabezado de /guia y el título de cada una de sus tres partes.',
    campos: [
      campo('titulo', 'Título de la página'),
      INTRODUCCION,
      campo('tituloDeAvisos', 'Título de los avisos'),
      campo('tituloDeVencimientos', 'Título de los vencimientos'),
      campo('tituloDelCronograma', 'Título del cronograma de SUNAT'),
    ],
    aviso: { titulo: 'Textos guardados', detalle: 'La página /guia ya muestra los textos nuevos.' },
  },
  blog: {
    ruta: '/blog',
    titulo: 'Textos de la página del blog',
    descripcion:
      'Lo que se ve en /blog: el encabezado sobre las publicaciones y el texto cuando todavía no hay ninguna.',
    campos: [
      campo('titulo', 'Título'),
      {
        ...INTRODUCCION,
        ayuda: 'Opcional. Aparece en /blog debajo del título, arriba de la lista de publicaciones.',
      },
      {
        ...campo('textoSinPublicaciones', 'Texto cuando no hay publicaciones'),
        ayuda:
          'Aparece en /blog mientras no haya publicaciones publicadas, con los botones de WhatsApp y de la guía de clientes.',
      },
    ],
    aviso: { titulo: 'Textos guardados', detalle: 'La página /blog ya muestra los textos nuevos.' },
  },
}

// Topes del grupo `seo` (`campoSeo`: la descripción tiene `maxLength: 160`).
export const LARGOS_DEL_SEO = { seoTitulo: 200, seoDescripcion: 160 } as const

// El formulario: un texto por campo de la página más `seoTitulo` y `seoDescripcion`.
export type FormularioDeTextos = Record<string, string>

export interface TextosDePaginaGuardados {
  pagina: PaginaConTextos
  formulario: FormularioDeTextos
  // `updatedAt` de la global (`null`: nunca se guardó).
  actualizadoEn: string | null
  // Para la vista de Google: el nombre que agrega la plantilla del título y la descripción del
  // sitio, que se usa si la página no tiene la suya ni introducción.
  google: { nombreDelSitio: string; descripcionDelSitio: string }
  // Enlace de WhatsApp del sitio (`configuracion-del-sitio`) para la vista del blog vacío; `null`
  // si no hay celular de WhatsApp: el sitio no dibuja ese botón.
  whatsapp: string | null
}

export const camposDelFormulario = (pagina: PaginaConTextos): string[] => [
  ...PAGINAS[pagina].campos.map((c) => c.nombre),
  'seoTitulo',
  'seoDescripcion',
]

export function hayCambiosEnLosTextos(original: FormularioDeTextos, actual: FormularioDeTextos) {
  const claves = new Set([...Object.keys(original), ...Object.keys(actual)])
  return [...claves].some((c) => (original[c] ?? '').trim() !== (actual[c] ?? '').trim())
}

// Lo que muestra Google, con las reglas del sitio (`/guia` y `/blog`): el título propio o el de la
// página, con « | » y el nombre del sitio (plantilla del layout); la descripción propia, si no la
// introducción y, si tampoco hay, la del sitio.
export function vistaDeGoogle(formulario: FormularioDeTextos, guardados: TextosDePaginaGuardados) {
  const texto = (c: string) => formulario[c]?.trim() ?? ''
  const titulo = texto('seoTitulo') || texto('titulo') || 'Sin título'
  const { nombreDelSitio, descripcionDelSitio } = guardados.google
  return {
    ruta: PAGINAS[guardados.pagina].ruta,
    titulo: nombreDelSitio ? `${titulo} | ${nombreDelSitio}` : titulo,
    descripcion: texto('seoDescripcion') || texto('introduccion') || descripcionDelSitio,
  }
}

// Lo que muestra /blog con estos textos, con las reglas del sitio: la introducción sobre la lista
// (sin texto, nada) y el estado vacío con sus acciones (`accionesDelBlogVacio`).
export function vistaDelBlog(formulario: FormularioDeTextos, guardados: TextosDePaginaGuardados) {
  return {
    introduccion: formulario.introduccion?.trim() || null,
    textoVacio: formulario.textoSinPublicaciones?.trim() ?? '',
    acciones: accionesDelBlogVacio(guardados.whatsapp),
  }
}

export const ERROR_TEXTOS_CAMBIADOS =
  'Alguien guardó estos textos mientras editabas. Recarga la página para ver lo último; tus cambios no se guardaron.'
export const ERROR_DATOS_DE_LOS_TEXTOS =
  'No se pudo guardar: algún texto no es válido. Revísalos e inténtalo de nuevo.'
