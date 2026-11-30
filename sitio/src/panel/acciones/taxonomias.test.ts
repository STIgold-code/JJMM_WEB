import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ERROR_SIN_PERMISO } from '../aplicacion/gestionar-mensajes'
import { ERROR_DE_FORMULARIO } from '../dominio/formularios'
import {
  ADMINISTRADOR,
  conSesion,
  dobles,
  EDITOR,
  nadaSeEscribio,
} from './prueba/dobles-de-payload'
import { prepararPublicaciones } from './prueba/publicaciones'

// Categorías y etiquetas con la guardia y el adaptador reales (solo Next y la Local API son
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

describe('sin sesión o con un tipo hostil', () => {
  it('nada se escribe', async () => {
    conSesion(null)
    const intentos = [
      () => acciones.guardarLaTaxonomia('categoria', null, { nombre: 'X' }),
      () => acciones.crearLaTaxonomiaDesdeElEditor('etiqueta', 'X'),
      () => acciones.eliminarLaTaxonomia('etiqueta', 2),
    ]
    for (const intento of intentos)
      await expect(intento()).rejects.toThrow('REDIRECCION /panel/ingreso')
    conSesion(ADMINISTRADOR)
    expect(await acciones.eliminarLaTaxonomia('usuarios', 1)).toEqual({
      ok: false,
      error: ERROR_DE_FORMULARIO,
    })
    nadaSeEscribio()
  })
})

describe('eliminar', () => {
  it('un editor no puede eliminar', async () => {
    conSesion(EDITOR)
    expect(await acciones.eliminarLaTaxonomia('etiqueta', 2)).toEqual({
      ok: false,
      error: ERROR_SIN_PERMISO,
    })
    nadaSeEscribio()
  })

  it('una categoría en uso se bloquea en el servidor y dice cuántas publicaciones la usan', async () => {
    conSesion(ADMINISTRADOR)
    const resultado = await acciones.eliminarLaTaxonomia('categoria', 1)
    expect(resultado).toEqual({
      ok: false,
      error: expect.stringMatching(/^No se puede eliminar: 2 publicaciones la usan\./),
    })
    nadaSeEscribio()
  })

  it('una etiqueta en uso se elimina (se quita de sus publicaciones)', async () => {
    conSesion(ADMINISTRADOR)
    expect(await acciones.eliminarLaTaxonomia('etiqueta', 2)).toMatchObject({ ok: true })
    expect(dobles.delete).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'etiquetas',
        id: 2,
        overrideAccess: false,
        user: ADMINISTRADOR,
      }),
    )
    expect(dobles.revalidatePath).toHaveBeenCalledWith('/panel', 'layout')
  })
})
