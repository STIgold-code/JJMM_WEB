import { beforeEach, describe, expect, it, vi } from 'vitest'

import { TEXTOS_DE_EQUIVALENCIAS } from '../aplicacion/gestionar-equivalencias'
import { ERROR_SIN_PERMISO } from '../aplicacion/gestionar-mensajes'
import {
  ADMINISTRADOR,
  conSesion,
  dobles,
  EDITOR,
  nadaSeEscribio,
  reiniciarDobles,
} from './prueba/dobles-de-payload'

// Eliminar equivalencias con la guardia y el adaptador reales (solo Next y la Local API son
// dobles): solo el administrador borra.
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

const { eliminarLaEquivalencia } = await import('./equivalencias')

beforeEach(() => {
  reiniciarDobles({ 'equivalencias-de-producto': [{ id: 1, palabra: 'gaseosa' }] })
  dobles.delete.mockResolvedValue({ id: 1, palabra: 'gaseosa', termino: 'refrescos' })
})

describe('eliminarLaEquivalencia', () => {
  it('un editor no puede eliminar: no llega a Payload', async () => {
    conSesion(EDITOR)
    expect(await eliminarLaEquivalencia(1)).toEqual({ ok: false, error: ERROR_SIN_PERMISO })
    nadaSeEscribio()
  })

  it('el administrador elimina con los permisos de la sesión y revalida', async () => {
    conSesion(ADMINISTRADOR)
    expect(await eliminarLaEquivalencia(1)).toEqual({
      ok: true,
      aviso: {
        titulo: 'Equivalencia eliminada',
        detalle: 'El buscador ya no relaciona «gaseosa» con el catálogo.',
      },
    })
    expect(dobles.delete).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'equivalencias-de-producto',
        id: 1,
        overrideAccess: false,
        user: ADMINISTRADOR,
      }),
    )
    expect(dobles.revalidatePath).toHaveBeenCalledWith('/admin', 'layout')
  })

  it('un id inválido no llega a Payload; uno que ya no existe avisa que se recargue', async () => {
    conSesion(ADMINISTRADOR)
    expect((await eliminarLaEquivalencia({ id: 1 })).ok).toBe(false)
    nadaSeEscribio()
    dobles.delete.mockRejectedValueOnce({ status: 404 })
    expect(await eliminarLaEquivalencia(7)).toEqual({
      ok: false,
      error: TEXTOS_DE_EQUIVALENCIAS.inexistente,
    })
    expect(dobles.revalidatePath).not.toHaveBeenCalled()
  })
})
