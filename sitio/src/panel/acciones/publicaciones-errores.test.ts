import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  ERROR_AL_DESPUBLICAR,
  ERROR_SLUG_REPETIDO,
  TEXTOS_DE_PUBLICACIONES,
} from '../aplicacion/escritura-de-publicaciones'
import { ADMINISTRADOR, conSesion, dobles, EDITOR } from './prueba/dobles-de-payload'
import { ENVIO, prepararPublicaciones } from './prueba/publicaciones'

// Errores de Payload en las publicaciones: un 400 vuelve tipado (la dirección repetida, en su
// campo) sin lanzar ni revalidar; cualquier otro error se propaga tal cual.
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

const acciones = await import('./publicaciones')

const rechazo400 = (...paths: string[]) => ({
  status: 400,
  data: { errors: paths.map((path) => ({ path })) },
})

beforeEach(() => {
  prepararPublicaciones()
  conSesion(EDITOR)
})

describe('un 400 de Payload', () => {
  it('la dirección repetida vuelve junto a su campo, sin lanzar ni revalidar', async () => {
    dobles.update.mockRejectedValueOnce(rechazo400('slug'))
    expect(await acciones.publicarLaPublicacion(5, ENVIO)).toEqual({
      estado: 'invalido',
      errores: { slug: ERROR_SLUG_REPETIDO },
    })
    expect(dobles.revalidatePath).not.toHaveBeenCalled()
  })

  it('un campo que el panel no conoce queda como error general', async () => {
    dobles.create.mockRejectedValueOnce(rechazo400('otro'))
    expect(
      await acciones.guardarBorradorDeLaPublicacion(null, { ...ENVIO, actualizadoEn: null }),
    ).toEqual({
      estado: 'error',
      error: TEXTOS_DE_PUBLICACIONES.invalido,
    })
  })

  it('al despublicar explica que lo último guardado está incompleto', async () => {
    dobles.update.mockRejectedValueOnce(rechazo400('extracto'))
    expect(await acciones.despublicarLaPublicacion(5)).toEqual({
      estado: 'error',
      error: ERROR_AL_DESPUBLICAR,
    })
  })

  it('un 404 al eliminar se explica, sin lanzar', async () => {
    conSesion(ADMINISTRADOR)
    dobles.delete.mockRejectedValueOnce({ status: 404 })
    expect(await acciones.eliminarLaPublicacion(5)).toEqual({
      ok: false,
      error: TEXTOS_DE_PUBLICACIONES.inexistente,
    })
  })
})

describe('otros errores', () => {
  it('se propagan: nunca se muestran como un dato inválido', async () => {
    const caida = Object.assign(new Error('conexión rechazada'), { status: 500 })
    dobles.update.mockRejectedValueOnce(caida)
    await expect(acciones.publicarLaPublicacion(5, ENVIO)).rejects.toBe(caida)
    dobles.update.mockRejectedValueOnce(new Error('sin conexión'))
    await expect(acciones.despublicarLaPublicacion(5)).rejects.toThrow('sin conexión')
    expect(dobles.revalidatePath).not.toHaveBeenCalled()
  })
})

describe('una publicación que no existe', () => {
  it('no se escribe', async () => {
    prepararPublicaciones({ ultima: null })
    conSesion(EDITOR)
    expect(await acciones.publicarLaPublicacion(5, ENVIO)).toEqual({
      estado: 'error',
      error: TEXTOS_DE_PUBLICACIONES.inexistente,
    })
    expect(dobles.update).not.toHaveBeenCalled()
  })
})
