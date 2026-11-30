import type { PayloadRequest } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import { ImagenEnUsoError, impedirBorrarImagenEnUso } from './impedir-borrar-imagen-en-uso'

interface Datos {
  globales?: Record<string, unknown>
  clientes?: unknown[]
  publicadas?: unknown[]
  borradores?: unknown[]
}

// Petición mínima: el inventario usa `findGlobal` y `find`. Se declara como `PayloadRequest`
// porque armar una real exige una instancia de Payload.
function peticion({ globales = {}, clientes = [], publicadas = [], borradores = [] }: Datos = {}) {
  const findGlobal = vi.fn(async ({ slug }: { slug: string }) => globales[slug] ?? {})
  const find = vi.fn(async (consulta: { collection: string; draft?: boolean }) => {
    if (consulta.collection === 'clientes') return { docs: clientes }
    return { docs: consulta.draft ? borradores : publicadas }
  })
  const req = { payload: { findGlobal, find } } as unknown as PayloadRequest
  return { req, findGlobal, find }
}

const borrar = (req: PayloadRequest, id: number) =>
  impedirBorrarImagenEnUso({ id, req, collection: {} as never, context: {} })

const contenidoCon = (medio: number) => ({
  root: { children: [{ type: 'upload', relationTo: 'medios', value: medio }] },
})

describe('impedirBorrarImagenEnUso', () => {
  it('rechaza (400) borrar el logotipo del sitio y dice dónde se usa', async () => {
    const { req } = peticion({ globales: { 'configuracion-del-sitio': { marca: { logo: 3 } } } })
    const intento = borrar(req, 3)
    await expect(intento).rejects.toBeInstanceOf(ImagenEnUsoError)
    await expect(borrar(req, 3)).rejects.toMatchObject({
      status: 400,
      message: expect.stringMatching(/Logotipo del sitio/),
    })
  })

  it('rechaza una imagen dentro del último borrador de una publicación', async () => {
    const borrador = { titulo: 'Cierre', imagen: null, contenido: contenidoCon(8) }
    const { req } = peticion({ borradores: [borrador] })
    await expect(borrar(req, 8)).rejects.toMatchObject({
      message: expect.stringMatching(/Dentro de la publicación «Cierre»/),
    })
  })

  it('rechaza el logotipo de un cliente y una portada del carrusel', async () => {
    const inicio = {
      secciones: [{ blockType: 'carrusel-de-portadas', portadas: [{ imagen: { id: 5 } }] }],
    }
    const { req } = peticion({
      globales: { 'pagina-de-inicio': inicio },
      clientes: [{ nombre: 'Cadex', logo: 6 }],
    })
    await expect(borrar(req, 5)).rejects.toMatchObject({ message: /Portada 1 del carrusel/ })
    await expect(borrar(req, 6)).rejects.toMatchObject({ message: /Cliente «Cadex»/ })
  })

  it('deja borrar una imagen que nada usa', async () => {
    const { req } = peticion({ globales: { 'configuracion-del-sitio': { marca: { logo: 3 } } } })
    await expect(borrar(req, 4)).resolves.toBeUndefined()
  })

  it('lee todo sin restricciones de acceso y dentro de la petición del borrado', async () => {
    const { req, findGlobal, find } = peticion()
    await borrar(req, 4)
    for (const llamada of [...findGlobal.mock.calls, ...find.mock.calls])
      expect(llamada[0]).toMatchObject({ overrideAccess: true, depth: 0, req })
    expect(find.mock.calls.map(([consulta]) => [consulta.collection, consulta.draft])).toEqual([
      ['clientes', undefined],
      ['publicaciones', undefined],
      ['publicaciones', true],
    ])
  })
})
