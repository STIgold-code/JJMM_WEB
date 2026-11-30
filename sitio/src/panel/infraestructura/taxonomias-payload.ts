import type { Payload, TypedUser } from 'payload'

import type { Categoria, Etiqueta } from '@/payload-types'

import type {
  EscrituraDeTaxonomia,
  RepositorioDeTaxonomias,
} from '../aplicacion/gestionar-taxonomias'
import type { EtiquetaDelPanel, TaxonomiaValidada, TipoDeTaxonomia } from '../dominio/taxonomias'
import type { ReferenciasDeUnaVersion } from '../dominio/usos-de-taxonomias'
import { escribirDocumento } from './errores-de-payload'
import type { SesionDelPanel } from './sesion-del-panel'

type Permisos = { overrideAccess: false; user: TypedUser; depth: 0 }

// Más categorías o etiquetas que esto no tiene un blog; el tope evita una lista sin límite.
const TOPE = 500
const TOPE_DE_PUBLICACIONES = 1000

const aCategoria = (doc: Categoria): EtiquetaDelPanel => ({
  id: doc.id,
  nombre: doc.nombre,
  slug: doc.slug,
  color: 'azul',
})

const aEtiqueta = (doc: Etiqueta): EtiquetaDelPanel => ({ ...aCategoria(doc), color: doc.color })

export async function listarCategorias(payload: Payload, permisos: Permisos) {
  const { docs } = await payload.find({
    collection: 'categorias',
    sort: 'nombre',
    limit: TOPE,
    ...permisos,
  })
  return docs.map(aCategoria)
}

export async function listarEtiquetas(payload: Payload, permisos: Permisos) {
  const { docs } = await payload.find({
    collection: 'etiquetas',
    sort: 'nombre',
    limit: TOPE,
    ...permisos,
  })
  return docs.map(aEtiqueta)
}

const idDe = (valor: number | { id: number } | null | undefined): number | null =>
  typeof valor === 'number' ? valor : (valor?.id ?? null)

// La fila principal y el último borrador de cada publicación (los dos pueden apuntar a otras).
async function leerReferencias(payload: Payload, permisos: Permisos) {
  const consulta = {
    collection: 'publicaciones',
    select: { categoria: true, etiquetas: true },
    limit: TOPE_DE_PUBLICACIONES,
    ...permisos,
  } as const
  const lecturas = await Promise.all([
    payload.find({ ...consulta, draft: false }),
    payload.find({ ...consulta, draft: true }),
  ])
  return lecturas.flatMap(({ docs }) =>
    docs.map((doc): ReferenciasDeUnaVersion => ({
      publicacion: doc.id,
      categoria: idDe(doc.categoria),
      etiquetas: (doc.etiquetas ?? []).flatMap((e) => idDe(e) ?? []),
    })),
  )
}

// Solo los campos de cada colección (una categoría no tiene color).
const deCategoria = ({ nombre, slug }: TaxonomiaValidada) => ({ nombre, slug })
const deEtiqueta = ({ nombre, slug, color }: TaxonomiaValidada) => ({ nombre, slug, color })

function escrituras(payload: Payload, permisos: Permisos) {
  return {
    crear: (tipo: TipoDeTaxonomia, v: TaxonomiaValidada) =>
      tipo === 'categoria'
        ? payload.create({ collection: 'categorias', data: deCategoria(v), ...permisos })
        : payload.create({ collection: 'etiquetas', data: deEtiqueta(v), ...permisos }),
    guardar: (tipo: TipoDeTaxonomia, id: number, v: TaxonomiaValidada) =>
      tipo === 'categoria'
        ? payload.update({ collection: 'categorias', id, data: deCategoria(v), ...permisos })
        : payload.update({ collection: 'etiquetas', id, data: deEtiqueta(v), ...permisos }),
    eliminar: (tipo: TipoDeTaxonomia, id: number) =>
      tipo === 'categoria'
        ? payload.delete({ collection: 'categorias', id, ...permisos })
        : payload.delete({ collection: 'etiquetas', id, ...permisos }),
  }
}

async function resultado(
  tipo: TipoDeTaxonomia,
  operacion: () => Promise<Categoria | Etiqueta>,
): Promise<EscrituraDeTaxonomia> {
  const escritura = await escribirDocumento(operacion)
  if (escritura.estado !== 'hecho') return escritura
  const doc = escritura.documento
  const taxonomia = tipo === 'etiqueta' && 'color' in doc ? aEtiqueta(doc) : aCategoria(doc)
  return { estado: 'hecho', taxonomia }
}

// Adaptador de Payload de categorías y etiquetas: Local API con `overrideAccess: false` y el
// usuario de la sesión. Sus hooks invalidan la caché del sitio (listados, páginas de cada una).
export function crearRepositorioDeTaxonomias(sesion: SesionDelPanel): RepositorioDeTaxonomias {
  const { payload } = sesion
  const permisos: Permisos = { overrideAccess: false, user: sesion.usuario, depth: 0 }
  const escribir = escrituras(payload, permisos)
  return {
    listar: (tipo) =>
      tipo === 'categoria'
        ? listarCategorias(payload, permisos)
        : listarEtiquetas(payload, permisos),
    leerReferencias: () => leerReferencias(payload, permisos),
    crear: (tipo, validados) => resultado(tipo, () => escribir.crear(tipo, validados)),
    guardar: (tipo, id, validados) => resultado(tipo, () => escribir.guardar(tipo, id, validados)),
    eliminar: (tipo, id) => resultado(tipo, () => escribir.eliminar(tipo, id)),
  }
}
