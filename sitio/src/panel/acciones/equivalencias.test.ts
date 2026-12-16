import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ERROR_DE_PALABRA_REPETIDA } from '../dominio/equivalencias'
import {
  conSesion,
  dobles,
  EDITOR,
  nadaSeEscribio,
  reiniciarDobles,
} from './prueba/dobles-de-payload'

// Las acciones de las equivalencias con la guardia y el adaptador reales: solo Next y la Local
// API de Payload son dobles.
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

const { eliminarLaEquivalencia, guardarLaEquivalencia } = await import('./equivalencias')

const FORMULARIO = { palabra: ' Gaseosa ', termino: 'refrescos' }

const ACCIONES_QUE_ESCRIBEN = [
  ['guardarLaEquivalencia (editar)', () => guardarLaEquivalencia(1, FORMULARIO)],
  ['guardarLaEquivalencia (crear)', () => guardarLaEquivalencia(null, FORMULARIO)],
  ['eliminarLaEquivalencia', () => eliminarLaEquivalencia(1)],
] as const

const rechazo400 = (...paths: string[]) => ({
  status: 400,
  data: { errors: paths.map((path) => ({ path })) },
})

beforeEach(() => {
  reiniciarDobles({
    'equivalencias-de-producto': [
      { id: 1, palabra: 'gaseosa', termino: 'bebidas' },
      { id: 2, palabra: 'celular', termino: 'teléfonos móviles' },
    ],
  })
  dobles.update.mockResolvedValue({ id: 1, palabra: 'gaseosa', termino: 'refrescos' })
  dobles.create.mockResolvedValue({ id: 9, palabra: 'laptop', termino: 'computadores notebook' })
  dobles.delete.mockResolvedValue({ id: 1, palabra: 'gaseosa', termino: 'refrescos' })
})

describe('acciones de equivalencias sin sesión', () => {
  it.each(ACCIONES_QUE_ESCRIBEN)('%s lleva al ingreso y no escribe nada', async (_, accion) => {
    conSesion(null)
    await expect(accion()).rejects.toThrow('REDIRECCION /admin/ingreso')
    expect(dobles.find).not.toHaveBeenCalled()
    nadaSeEscribio()
  })

  it.each(ACCIONES_QUE_ESCRIBEN)(
    '%s tampoco escribe con una cuenta ajena al equipo',
    async (_, accion) => {
      conSesion({ id: 9, rol: 'otro' })
      await expect(accion()).rejects.toThrow('REDIRECCION /admin/ingreso')
      nadaSeEscribio()
    },
  )
})

describe('guardarLaEquivalencia', () => {
  it('al editar escribe solo la palabra limpia y el término, con los permisos de la sesión', async () => {
    conSesion(EDITOR)
    expect(await guardarLaEquivalencia('1', FORMULARIO)).toMatchObject({ estado: 'guardado' })
    expect(dobles.update).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'equivalencias-de-producto',
        id: 1,
        data: { palabra: 'gaseosa', termino: 'refrescos' },
        overrideAccess: false,
        user: EDITOR,
      }),
    )
    expect(dobles.revalidatePath).toHaveBeenCalledWith('/admin', 'layout')
  })

  it('un editor crea una equivalencia nueva', async () => {
    conSesion(EDITOR)
    const formulario = { palabra: 'Laptop', termino: 'computadores notebook' }
    expect(await guardarLaEquivalencia(null, formulario)).toEqual({
      estado: 'guardado',
      aviso: {
        titulo: 'Equivalencia creada',
        detalle: 'Quien busque «laptop» verá los resultados de «computadores notebook».',
      },
    })
    expect(dobles.create).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'equivalencias-de-producto',
        data: { palabra: 'laptop', termino: 'computadores notebook' },
        user: EDITOR,
      }),
    )
  })

  it('una palabra que ya tiene equivalencia (sin acentos ni mayúsculas) no llega a Payload', async () => {
    conSesion(EDITOR)
    expect(await guardarLaEquivalencia(null, { palabra: 'CELULÁR', termino: 'móviles' })).toEqual({
      estado: 'invalido',
      errores: { palabra: ERROR_DE_PALABRA_REPETIDA },
    })
    nadaSeEscribio()
  })

  it('un dato inválido o un id hostil no llegan a Payload', async () => {
    conSesion(EDITOR)
    expect((await guardarLaEquivalencia(1, { palabra: '5020', termino: 'x' })).estado).toBe(
      'invalido',
    )
    expect((await guardarLaEquivalencia('1;DROP', FORMULARIO)).estado).toBe('error')
    nadaSeEscribio()
  })

  it('un 400 de unicidad de la colección vuelve al campo «palabra», sin revalidar', async () => {
    conSesion(EDITOR)
    dobles.create.mockRejectedValueOnce(rechazo400('palabraNormalizada'))
    expect(await guardarLaEquivalencia(null, { palabra: 'tv', termino: 'televisores' })).toEqual({
      estado: 'invalido',
      errores: { palabra: ERROR_DE_PALABRA_REPETIDA },
    })
    expect(dobles.revalidatePath).not.toHaveBeenCalled()
  })

  it('cualquier otro error se propaga: nunca se muestra como un dato inválido', async () => {
    conSesion(EDITOR)
    const caida = Object.assign(new Error('conexión rechazada'), { status: 500 })
    dobles.update.mockRejectedValueOnce(caida)
    await expect(guardarLaEquivalencia(1, FORMULARIO)).rejects.toBe(caida)
    expect(dobles.revalidatePath).not.toHaveBeenCalled()
  })
})
