import { CONTENIDO_COMPLETO } from '@/modulos/blog/dominio/prueba/contenido-de-ejemplo'
import { dobles, reiniciarDobles } from './dobles-de-payload'

// Datos y dobles de Payload para las acciones de publicaciones, categorías y etiquetas. Las
// consultas por `id in [...]` filtran de verdad (así un id ajeno no existe) y `findByID` distingue
// la última versión (`draft: true`) de la fila principal.
export const ACTUALIZADO = '2026-11-27T10:00:00.000Z'

export const ULTIMA_VERSION = {
  id: 5,
  titulo: 'Cierre del mes',
  slug: 'cierre-del-mes',
  extracto: 'Lo que necesitamos para cerrar tu contabilidad.',
  imagen: 4,
  categoria: 1,
  etiquetas: [2],
  fechaDePublicacion: '2026-11-18T14:00:00.000Z',
  seo: { titulo: null, descripcion: null },
  contenido: CONTENIDO_COMPLETO,
  updatedAt: ACTUALIZADO,
  _status: 'draft',
}

export const ENVIO = {
  titulo: 'Cierre del mes',
  slug: 'cierre-del-mes',
  extracto: 'Lo que necesitamos para cerrar tu contabilidad.',
  imagen: 4,
  categoria: 1,
  etiquetas: [2],
  fecha: '2026-11-18T09:00',
  seoTitulo: '',
  seoDescripcion: '',
  contenido: CONTENIDO_COMPLETO,
  actualizadoEn: ACTUALIZADO,
}

const COLECCIONES = {
  categorias: [{ id: 1, nombre: 'Tributación', slug: 'tributacion' }],
  etiquetas: [
    { id: 2, nombre: 'IGV', slug: 'igv', color: 'azul' },
    { id: 3, nombre: 'SUNAT', slug: 'sunat', color: 'amarillo' },
  ],
  medios: [
    { id: 4, mimeType: 'image/webp', url: '/api/medios/file/a.webp', alt: 'A', filename: 'a.webp' },
    { id: 7, mimeType: 'image/png', url: '/api/medios/file/b.png', alt: 'B', filename: 'b.png' },
    {
      id: 8,
      mimeType: 'application/pdf',
      url: '/api/medios/file/c.pdf',
      alt: 'C',
      filename: 'c.pdf',
    },
  ],
}

type Consulta = { collection: string; where?: { id?: { in?: number[] } }; draft?: boolean }

const filtrar = (
  { collection, where }: Consulta,
  docs: Readonly<Record<string, { id: number }[]>>,
) => {
  const todos = docs[collection] ?? []
  const ids = where?.id?.in
  return ids ? todos.filter((doc) => ids.includes(doc.id)) : todos
}

interface Escenario {
  // La última versión guardada (`null`: la publicación no existe).
  ultima?: object | null
  // `_status` de la fila principal.
  publica?: 'draft' | 'published'
  publicaciones?: { id: number }[]
}

export function prepararPublicaciones({
  ultima = ULTIMA_VERSION,
  publica = 'draft',
  publicaciones = [],
}: Escenario = {}) {
  const docs = { ...COLECCIONES, publicaciones }
  reiniciarDobles(docs, { 'configuracion-del-sitio': { marca: { nombreComercial: 'Estudio' } } })
  dobles.find.mockImplementation(async (consulta: Consulta) => ({ docs: filtrar(consulta, docs) }))
  dobles.count.mockImplementation(async (consulta: Consulta) => ({
    totalDocs: filtrar(consulta, docs).length,
  }))
  dobles.findByID.mockImplementation(async ({ draft }: Consulta) => {
    if (!ultima) return null
    return draft ? ultima : { ...ultima, _status: publica }
  })
  const escrito = { ...ULTIMA_VERSION, updatedAt: '2026-11-28T15:00:00.000Z' }
  dobles.create.mockResolvedValue({ ...escrito, id: 9 })
  dobles.update.mockResolvedValue(escrito)
  dobles.delete.mockResolvedValue(escrito)
}
