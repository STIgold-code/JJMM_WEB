import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ERROR_SIN_PERMISO } from '../aplicacion/gestionar-mensajes'
import { ERROR_DATOS_DEL_ESTUDIO } from '../dominio/datos-del-estudio'
import { ERROR_DE_CELULAR } from '../dominio/respuesta-al-mensaje'
import { ERROR_DE_URL_DE_RED } from '../dominio/validacion-de-datos-del-estudio'
import { CONFIGURACION, FORMULARIO, MEDIOS } from './prueba/datos-del-estudio'
import { ADMINISTRADOR, conSesion, dobles, reiniciarDobles } from './prueba/dobles-de-payload'

// Errores de Payload al guardar «Datos del estudio», con la guardia y el adaptador reales: un 400
// vuelve tipado y junto a su campo (también dentro de los grupos y de las redes), un 403 es «sin
// permiso» y cualquier otro error se propaga tal cual.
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

const { guardarLosDatosDelEstudio } = await import('./datos-del-estudio')

const rechazo400 = (...paths: string[]) => ({
  status: 400,
  data: { errors: paths.map((path) => ({ path })) },
})

beforeEach(() => {
  reiniciarDobles({ medios: MEDIOS }, { 'configuracion-del-sitio': CONFIGURACION })
  conSesion(ADMINISTRADOR)
})

describe('cuando Payload rechaza los datos (400)', () => {
  it('cada error vuelve junto a su campo, también dentro de un grupo y de una red', async () => {
    dobles.updateGlobal.mockRejectedValueOnce(
      rechazo400('contacto.celularWhatsApp', 'redesSociales.1.url', 'redesSociales.0.url'),
    )
    expect(await guardarLosDatosDelEstudio(FORMULARIO)).toEqual({
      estado: 'invalido',
      errores: {
        celularWhatsApp: ERROR_DE_CELULAR,
        red: { 0: { url: ERROR_DE_URL_DE_RED }, 1: { url: ERROR_DE_URL_DE_RED } },
      },
    })
    expect(dobles.revalidatePath).not.toHaveBeenCalled()
  })

  it('un campo que el formulario no tiene queda como aviso general', async () => {
    dobles.updateGlobal.mockRejectedValueOnce(rechazo400('otroGrupo.campo'))
    expect(await guardarLosDatosDelEstudio(FORMULARIO)).toEqual({
      estado: 'error',
      error: ERROR_DATOS_DEL_ESTUDIO,
    })
  })
})

describe('cuando la cuenta no tiene permiso (403)', () => {
  it('devuelve «sin permiso» sin lanzar', async () => {
    dobles.updateGlobal.mockRejectedValueOnce({ status: 403 })
    expect(await guardarLosDatosDelEstudio(FORMULARIO)).toEqual({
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
    await expect(guardarLosDatosDelEstudio(FORMULARIO)).rejects.toBe(caida)
    dobles.findGlobal.mockRejectedValueOnce(new Error('sin conexión'))
    await expect(guardarLosDatosDelEstudio(FORMULARIO)).rejects.toThrow('sin conexión')
    dobles.find.mockRejectedValueOnce(new Error('sin conexión'))
    await expect(guardarLosDatosDelEstudio(FORMULARIO)).rejects.toThrow('sin conexión')
    expect(dobles.revalidatePath).not.toHaveBeenCalled()
  })
})
