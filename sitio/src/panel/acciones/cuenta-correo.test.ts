import { AuthenticationError } from 'payload'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  ADMINISTRADOR,
  conSesion,
  dobles,
  EDITOR,
  reiniciarDobles,
} from './prueba/dobles-de-payload'

// «Cambiar correo» de «Mi cuenta», con la guardia y el adaptador reales (solo Next y la Local API
// son dobles). Sin sesión no escribe: lo prueba `cuenta.test.ts` junto a las demás acciones.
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

const { cambiarElCorreoPropio } = await import('./cuenta')

beforeEach(() => {
  reiniciarDobles({})
  dobles.update.mockResolvedValue({ id: 2 })
  dobles.login.mockResolvedValue({ token: 'jwt', user: EDITOR })
})

describe('cambiarElCorreoPropio', () => {
  it('verifica la contraseña con el correo de la sesión y cambia solo el correo de su cuenta', async () => {
    conSesion(EDITOR)
    const formulario = { correo: 'Nuevo@JJMM.pe', clave: 'mi clave', id: 1, rol: 'administrador' }
    const estado = await cambiarElCorreoPropio(formulario)
    expect(estado.estado).toBe('cambiado')
    expect(dobles.login).toHaveBeenCalledWith({
      collection: 'usuarios',
      data: { email: EDITOR.email, password: 'mi clave' },
    })
    expect(dobles.update).toHaveBeenCalledWith({
      collection: 'usuarios',
      id: EDITOR.id,
      data: { email: 'nuevo@jjmm.pe' },
      overrideAccess: false,
      user: EDITOR,
      depth: 0,
    })
    expect(dobles.revalidatePath).toHaveBeenCalledWith('/panel', 'layout')
  })

  it('con la contraseña equivocada no cambia nada', async () => {
    conSesion(ADMINISTRADOR)
    dobles.login.mockRejectedValueOnce(new AuthenticationError())
    expect((await cambiarElCorreoPropio({ correo: 'n@jjmm.pe', clave: 'x' })).estado).toBe(
      'invalido',
    )
    expect(dobles.update).not.toHaveBeenCalled()
    expect(dobles.revalidatePath).not.toHaveBeenCalled()
  })
})
