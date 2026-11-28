import { RUTA_DE_AREAS } from './areas-de-servicio'
import { RUTA_DE_CLIENTES } from './clientes'
import { RUTA_DE_FILAS_DE_LA_TABLA, RUTA_DE_PLANES } from './planes'
import type { Aviso } from './respuesta-al-mensaje'
import { RUTA_DE_LA_PAGINA_DE_INICIO } from './rutas-del-panel'
import { RUTA_DE_SEDES } from './sedes'
import type { ImagenElegida } from './selector-de-imagen'
import type { LecturaDeTextoEnriquecido } from './texto-enriquecido'
import { RUTA_DE_VALORES } from './valores'

// Las seis secciones de la página de inicio que se editan con un formulario propio (el carrusel
// tiene el suyo). Cada una edita solo los campos reales de su bloque; las listas que muestran
// (áreas, planes, valores, clientes, sedes) se editan en su pantalla.
export const TIPOS_DE_SECCION_EDITABLE = [
  'quienes-somos',
  'servicios',
  'planes',
  'por-que-elegirnos',
  'clientes',
  'contacto',
] as const

export type TipoDeSeccionEditable = (typeof TIPOS_DE_SECCION_EDITABLE)[number]

export const esTipoEditable = (tipo: unknown): tipo is TipoDeSeccionEditable =>
  TIPOS_DE_SECCION_EDITABLE.some((editable) => editable === tipo)

export const RUTA_DE_LA_SECCION = `${RUTA_DE_LA_PAGINA_DE_INICIO}/seccion`

export const rutaDeLaSeccion = (id: string): string =>
  `${RUTA_DE_LA_SECCION}?seccion=${encodeURIComponent(id)}`

// El id de un bloque llega en la URL o del navegador: lo que no tiene forma de id no se consulta.
const PATRON_DE_ID = /^[\w-]{1,64}$/

export const leerIdDeSeccion = (valor: unknown): string | null =>
  typeof valor === 'string' && PATRON_DE_ID.test(valor) ? valor : null

export interface EncabezadoGuardado {
  titulo: string
  bajada: string | null
  ancla: string | null
}

export interface CifraGuardada {
  prefijo: string | null
  valor: number
  sufijo: string | null
  descripcion: string
}

export type ContenidoGuardado =
  | { tipo: 'quienes-somos'; cifras: CifraGuardada[]; presentacion: LecturaDeTextoEnriquecido }
  | { tipo: 'servicios'; imagenDeLaRueda: ImagenElegida | null; textoDelBoton: string }
  | {
      tipo: 'planes'
      encabezadoDeCaracteristicas: string
      textoDelBoton: string
      notaAlPie: string | null
    }
  | { tipo: 'por-que-elegirnos' }
  | { tipo: 'clientes' }
  | {
      tipo: 'contacto'
      formulario: {
        titulo: string
        texto: string | null
        textoDelBoton: string
        opciones: string[]
      }
      canales: {
        comoLlegar: string | null
        botonDelMapa: string | null
        fotoDelMapa: ImagenElegida | null
      }
    }

// Una sección guardada tal como la lee el adaptador. `actualizadoEn`: la versión de la página.
export interface SeccionParaEditar {
  id: string
  actualizadoEn: string
  encabezado: EncabezadoGuardado
  contenido: ContenidoGuardado
}

interface DescripcionDeSeccion {
  nombre: string
  bajada: string
  // Las pantallas donde se editan las listas que muestra.
  irA: { texto: string; ruta: string }[]
}

// Textos de cada editor (maqueta aprobada) y las pantallas donde se editan sus listas.
export const DESCRIPCIONES_DE_SECCION: Readonly<
  Record<TipoDeSeccionEditable, DescripcionDeSeccion>
> = {
  'quienes-somos': {
    nombre: 'Quiénes somos',
    bajada: 'La presentación del estudio y sus cifras. Todo lo de esta sección se edita aquí.',
    irA: [],
  },
  servicios: {
    nombre: 'Nuestros servicios',
    bajada:
      'La rueda SIGE Mype con sus áreas. Aquí van el encabezado, la imagen de la rueda y el texto del botón; cada área se edita en su propia pantalla.',
    irA: [{ texto: 'Ir a Áreas de servicio', ruta: RUTA_DE_AREAS }],
  },
  planes: {
    nombre: 'Nuestros planes',
    bajada:
      'Los textos de la tabla comparativa. Los planes y lo que incluye cada uno se editan en Planes.',
    irA: [
      { texto: 'Filas de la tabla', ruta: RUTA_DE_FILAS_DE_LA_TABLA },
      { texto: 'Ir a Planes', ruta: RUTA_DE_PLANES },
    ],
  },
  'por-que-elegirnos': {
    nombre: '¿Por qué elegirnos?',
    bajada: 'El encabezado de la sección. Los valores con su ícono se editan en Valores.',
    irA: [{ texto: 'Ir a Valores', ruta: RUTA_DE_VALORES }],
  },
  clientes: {
    nombre: 'Nuestros clientes',
    bajada: 'El encabezado del carrusel de logotipos. Los logotipos se editan en Clientes.',
    irA: [{ texto: 'Ir a Clientes', ruta: RUTA_DE_CLIENTES }],
  },
  contacto: {
    nombre: 'Contáctanos',
    bajada:
      'Los textos del formulario y de los botones de cada sede. Dirección, celulares y mapa de cada sede se editan en Sedes.',
    irA: [{ texto: 'Ir a Sedes', ruta: RUTA_DE_SEDES }],
  },
}

export const avisoDeSeccionGuardada = (nombre: string): Aviso => ({
  titulo: 'Sección guardada',
  detalle: `«${nombre}» ya muestra los cambios en el inicio.`,
})

export const ERROR_SIN_SECCION =
  'Esta sección ya no está en la página de inicio. Recarga la página para ver lo último.'
export const AVISO_PRESENTACION_NO_EDITABLE =
  'La presentación guardada tiene formatos que el panel no puede editar (enlaces, listas, títulos, imágenes o cursivas). Por ahora solo el desarrollador puede cambiarla. El resto de la sección sí se guarda y la presentación queda tal como está.'
export const ERROR_TEXTO_NO_SOPORTADO =
  'La presentación guardada tiene formatos que el panel no puede editar (enlaces, listas, títulos, imágenes o cursivas). Para no perderlos, no se guardó nada: pide al desarrollador que la revise.'
export const ERROR_ANCLA_REPETIDA =
  'Otra sección del inicio ya usa esa ancla. Elige un nombre distinto.'
