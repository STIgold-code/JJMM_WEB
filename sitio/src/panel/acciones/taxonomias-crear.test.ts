import { beforeEach, describe, expect, it, vi } from 'vitest'

import { conSesion, dobles, EDITOR, nadaSeEscribio } from './prueba/dobles-de-payload'
import { prepararPublicaciones } from './prueba/publicaciones'

// Crear y renombrar categorías y etiquetas con la guardia y el adaptador reales (solo Next y la Local API son
// dobles). La fixture tiene la categoría 1 y las etiquetas 2 (IGV) y 3 (SUNAT).
vi.mock('next/headers', () => ({ headers: async () => new Headers() }))
vi.mock('next/navigation', async () => ({
  redirect: (await import('./prueba/dobles-de-payload')).redireccionDePrueba,
}))
vi.mock('next/cache', async () => ({
  revalidatePath: (await import('./prueba/dobles-de-payload')).dobles.revalidatePath,
}))
vi.mock('@/compartido/infraestructura/instancia-payload', async () => {
  const { payloadDoble } = await import('./prueba/dobles-de-payload')
  return { obtenerPayload: async () => payloadDoble }
})

const acciones = await import('./taxonomias')

// Dos publicaciones usan la categoría 1; una de ellas, la etiqueta 2.
const EN_USO = [
  { id: 5, categoria: 1, etiquetas: [2] },
  { id: 6, categoria: 1, etiquetas: [] },
]

function preparar() {
  prepararPublicaciones({ publicaciones: EN_USO })
  dobles.create.mockResolvedValue({ id: 10, nombre: 'Laboral', slug: 'laboral', color: 'azul' })
  dobles.delete.mockResolvedValue({ id: 2, nombre: 'IGV', slug: 'igv', color: 'azul' })
}

beforeEach(preparar)

describe('crear y renombrar', () => {
  it('desde el editor, un nombre que ya existe (sin tildes ni mayúsculas) usa la existente', async () => {
    conSesion(EDITOR)
    expect(await acciones.crearLaTaxonomiaDesdeElEditor('etiqueta', ' igv ')).toEqual({
      ok: true,
      creada: false,
      taxonomia: { id: 2, nombre: 'IGV', slug: 'igv', color: 'azul' },
    })
    nadaSeEscribio()
  })

  it('desde el editor, uno nuevo se crea con la dirección del nombre', async () => {
    conSesion(EDITOR)
    expect(await acciones.crearLaTaxonomiaDesdeElEditor('categoria', 'Laboral')).toMatchObject({
      ok: true,
      creada: true,
    })
    expect(dobles.create).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'categorias',
        data: { nombre: 'Laboral', slug: 'laboral' },
        user: EDITOR,
      }),
    )
  })

  it('una dirección que ya usa otra se rechaza junto al campo, sin escribir', async () => {
    conSesion(EDITOR)
    const resultado = await acciones.guardarLaTaxonomia('etiqueta', 3, {
      nombre: 'Otra',
      slug: 'igv',
      color: 'rojo',
    })
    expect(resultado).toEqual({
      estado: 'invalido',
      errores: { nombre: 'Ya existe «IGV» con ese nombre o dirección.' },
    })
    nadaSeEscribio()
  })

  it('renombrar escribe solo nombre, dirección y color; un 400 vuelve tipado', async () => {
    conSesion(EDITOR)
    dobles.update.mockResolvedValueOnce({
      id: 3,
      nombre: 'SUNAT',
      slug: 'sunat-peru',
      color: 'rojo',
    })
    expect(
      await acciones.guardarLaTaxonomia('etiqueta', 3, {
        nombre: 'SUNAT',
        slug: 'sunat-peru',
        color: 'rojo',
      }),
    ).toMatchObject({
      estado: 'guardado',
    })
    expect(dobles.update).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 3,
        data: { nombre: 'SUNAT', slug: 'sunat-peru', color: 'rojo' },
      }),
    )
    dobles.update.mockRejectedValueOnce({ status: 400, data: { errors: [{ path: 'slug' }] } })
    expect(
      await acciones.guardarLaTaxonomia('etiqueta', 3, {
        nombre: 'SUNAT',
        slug: 'sunat-2',
        color: 'rojo',
      }),
    ).toEqual({
      estado: 'invalido',
      errores: { slug: 'Ya existe otra con ese valor.' },
    })
  })
})
