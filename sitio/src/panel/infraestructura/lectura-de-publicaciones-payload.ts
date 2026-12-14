import type { Payload, TypedUser } from 'payload'

import type { Publicacione } from '@/payload-types'

import type {
  PublicacionGuardada,
  RepositorioDeEdicionDePublicaciones,
} from '../aplicacion/consultar-publicacion'
import type {
  RepositorioDeLecturaDePublicaciones,
  UltimaVersion,
} from '../aplicacion/consultar-publicaciones'
import type { EstadoParaGuardar } from '../aplicacion/escritura-de-publicaciones'
import { revisarContenido } from '@/modulos/blog/dominio/contenido-de-publicacion'
import { aImagenElegida } from './bloque-de-carrusel-payload'
import { listarCategorias, listarEtiquetas } from './taxonomias-payload'
import type { SesionDelPanel } from './sesion-del-panel'

const COLECCION = 'publicaciones'
// El blog tiene decenas de publicaciones; el tope evita leer una lista sin límite.
export const TOPE_DE_PUBLICACIONES = 1000

export type Permisos = { overrideAccess: false; user: TypedUser; depth: 0 }

const idDe = (valor: number | { id: number } | null | undefined): number | null =>
  typeof valor === 'number' ? valor : (valor?.id ?? null)

const aUltimaVersion = (doc: Partial<Publicacione> & { id: number }): UltimaVersion => ({
  id: doc.id,
  titulo: doc.titulo || '',
  categoria: idDe(doc.categoria),
  imagen: idDe(doc.imagen),
  fechaDePublicacion: doc.fechaDePublicacion ?? null,
  estado: doc._status ?? null,
})

// La última versión (con `draft: true`) y la fila principal (lo público) de una publicación.
async function leerAmbas(payload: Payload, permisos: Permisos, id: number) {
  const consulta = { collection: COLECCION, id, disableErrors: true, ...permisos } as const
  const [ultima, principal] = await Promise.all([
    payload.findByID({ ...consulta, draft: true }),
    payload.findByID({ ...consulta, draft: false, select: { _status: true, slug: true } }),
  ])
  return ultima ? { ultima, principal } : null
}

// Un borrador puede tener vacíos los campos obligatorios (Payload no los valida).
const texto = (valor: string | null | undefined): string => valor ?? ''

const seoDe = (seo: Publicacione['seo']) => ({
  titulo: seo?.titulo ?? null,
  descripcion: seo?.descripcion ?? null,
})

const publicaDe = (principal: Partial<Publicacione> | null) => ({
  estado: principal?._status ?? null,
  slug: principal?.slug ?? null,
})

const aGuardada = (
  ultima: Publicacione,
  principal: Partial<Publicacione> | null,
): PublicacionGuardada => ({
  ...aUltimaVersion(ultima),
  slug: texto(ultima.slug),
  extracto: texto(ultima.extracto),
  etiquetas: (ultima.etiquetas ?? []).flatMap((etiqueta) => idDe(etiqueta) ?? []),
  seo: seoDe(ultima.seo),
  contenido: ultima.contenido,
  actualizadoEn: ultima.updatedAt,
  estadoDeLaVersion: ultima._status ?? null,
  publica: publicaDe(principal),
})

export async function leerParaGuardar(
  payload: Payload,
  permisos: Permisos,
  id: number,
): Promise<EstadoParaGuardar | null> {
  const ambas = await leerAmbas(payload, permisos, id)
  if (!ambas) return null
  return {
    actualizadoEn: ambas.ultima.updatedAt,
    contenidoEditable: revisarContenido(ambas.ultima.contenido).soportado,
    publicada: ambas.principal?._status === 'published',
  }
}

async function imagenes(payload: Payload, permisos: Permisos, ids: readonly number[]) {
  if (ids.length === 0) return []
  const { docs } = await payload.find({
    collection: 'medios',
    where: { id: { in: [...ids] } },
    pagination: false,
    ...permisos,
  })
  return docs.flatMap((medio) => aImagenElegida(medio) ?? [])
}

// Adaptador de Payload de las lecturas de publicaciones (listado y edición), con los permisos de
// la sesión. Todo con `depth: 0`: las relaciones llegan como ids y el contenido tal como se guardó.
export function crearLecturaDePublicaciones(
  sesion: SesionDelPanel,
): RepositorioDeLecturaDePublicaciones & RepositorioDeEdicionDePublicaciones {
  const { payload } = sesion
  const permisos: Permisos = { overrideAccess: false, user: sesion.usuario, depth: 0 }
  const lista = { collection: COLECCION, limit: TOPE_DE_PUBLICACIONES, ...permisos } as const
  const campos = {
    titulo: true,
    categoria: true,
    imagen: true,
    fechaDePublicacion: true,
    _status: true,
  } as const
  return {
    listarUltimasVersiones: async () =>
      (await payload.find({ ...lista, draft: true, select: campos })).docs.map(aUltimaVersion),
    listarEstadosPublicos: async () => {
      const { docs } = await payload.find({ ...lista, draft: false, select: { _status: true } })
      return docs.map((doc) => ({ id: doc.id, estado: doc._status ?? null }))
    },
    nombresDeCategorias: async () =>
      new Map((await listarCategorias(payload, permisos)).map((c) => [c.id, c.nombre])),
    miniaturas: (ids) => imagenes(payload, permisos, ids),
    buscar: async (id) => {
      const ambas = await leerAmbas(payload, permisos, id)
      return ambas ? aGuardada(ambas.ultima, ambas.principal) : null
    },
    listarCategorias: () => listarCategorias(payload, permisos),
    listarEtiquetas: () => listarEtiquetas(payload, permisos),
    imagenes: (ids) => imagenes(payload, permisos, ids),
    ...textosDelSitio(payload, permisos),
  }
}

// Nombre del estudio (vista de Google) y título del blog (migas de la vista previa).
function textosDelSitio(payload: Payload, permisos: Permisos) {
  return {
    nombreDelSitio: async () =>
      (await payload.findGlobal({ slug: 'configuracion-del-sitio', ...permisos })).marca
        ?.nombreComercial ?? '',
    tituloDelBlog: async () =>
      (await payload.findGlobal({ slug: 'pagina-del-blog', ...permisos })).titulo ?? '',
  }
}
