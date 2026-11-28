import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ERROR_SIN_PERMISO } from '../aplicacion/gestionar-mensajes'
import { ERROR_IMAGEN_INEXISTENTE } from '../dominio/errores-del-carrusel'
import { ERROR_DATOS_DEL_MENU } from '../dominio/menu-del-sitio'
import { ERROR_DE_ETIQUETA } from '../dominio/validacion-del-menu-del-sitio'
import { ADMINISTRADOR, conSesion, dobles, reiniciarDobles } from './prueba/dobles-de-payload'
import { FORMULARIO, MEDIOS, NAVEGACION, PAGINA_DE_INICIO } from './prueba/menu-del-sitio'

// Errores de Payload al guardar «Menú del sitio», con la guardia y el adaptador reales: un 400
// vuelve tipado y junto a su ítem, un 403 es «sin permiso» y cualquier otro error se propaga.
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

const { guardarElMenuDelSitio } = await import('./menu-del-sitio')

const rechazo400 = (...paths: string[]) => ({
  status: 400,
  data: { errors: paths.map((path) => ({ path })) },
})

beforeEach(() => {
  reiniciarDobles(
    { medios: MEDIOS },
    { navegacion: NAVEGACION, 'pagina-de-inicio': PAGINA_DE_INICIO },
  )
  conSesion(ADMINISTRADOR)
})

describe('cuando Payload rechaza los datos (400)', () => {
  it('cada error vuelve junto a su ítem; los de un mismo ítem se juntan', async () => {
    dobles.updateGlobal.mockRejectedValueOnce(
      rechazo400('items.0.etiqueta', 'items.2.destino', 'items.2.imagen'),
    )
    expect(await guardarElMenuDelSitio(FORMULARIO)).toEqual({
      estado: 'invalido',
      errores: {
        item: {
          0: { etiqueta: ERROR_DE_ETIQUETA },
          2: { destino: expect.any(String), imagen: ERROR_IMAGEN_INEXISTENTE },
        },
      },
    })
    expect(dobles.revalidatePath).not.toHaveBeenCalled()
  })

  it('un campo que el formulario no tiene queda como aviso general', async () => {
    dobles.updateGlobal.mockRejectedValueOnce(rechazo400('otro'))
    expect(await guardarElMenuDelSitio(FORMULARIO)).toEqual({
      estado: 'error',
      error: ERROR_DATOS_DEL_MENU,
    })
  })
})

describe('cuando la cuenta no tiene permiso (403)', () => {
  it('devuelve «sin permiso» sin lanzar', async () => {
    dobles.updateGlobal.mockRejectedValueOnce({ status: 403 })
    expect(await guardarElMenuDelSitio(FORMULARIO)).toEqual({
      estado: 'error',
      error: ERROR_SIN_PERMISO,
    })
    expect(dobles.revalidatePath).not.toHaveBeenCalled()
  })
})

describe('cualquier otro error de Payload', () => {
  it('se propaga (por ejemplo, la base caída): nunca se muestra como un dato inválido', async () => {
    const caida = Object.assign(new Error('conexión rechazada'), { status: 500 })
    dobles.updateGlobal.mockRejectedValueOnce(caida)
    await expect(guardarElMenuDelSitio(FORMULARIO)).rejects.toBe(caida)
    dobles.findGlobal.mockRejectedValueOnce(new Error('sin conexión'))
    await expect(guardarElMenuDelSitio(FORMULARIO)).rejects.toThrow('sin conexión')
    expect(dobles.revalidatePath).not.toHaveBeenCalled()
  })
})
