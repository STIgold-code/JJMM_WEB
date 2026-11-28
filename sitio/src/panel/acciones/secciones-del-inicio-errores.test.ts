import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ERROR_SIN_PERMISO } from '../aplicacion/gestionar-mensajes'
import { ERROR_DATOS_DE_LA_PAGINA } from '../dominio/pagina-de-inicio'
import { conSesion, dobles, EDITOR, reiniciarDobles } from './prueba/dobles-de-payload'
import {
  FORMULARIO_DE_CONTACTO,
  FORMULARIO_DE_QUIENES,
  PAGINA,
} from './prueba/secciones-del-inicio'

// Errores de Payload al guardar una sección del inicio, con la guardia y el adaptador reales: un
// 400 vuelve tipado y junto a su campo (rutas dentro del bloque), uno de otra sección es un aviso
// general, un 403 es «sin permiso» y cualquier otro error se propaga tal cual.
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

const { guardarLaSeccion } = await import('./secciones-del-inicio')

const rechazo400 = (...paths: string[]) => ({
  status: 400,
  data: { errors: paths.map((path) => ({ path })) },
})

beforeEach(() => {
  reiniciarDobles({ medios: [{ id: 8, mimeType: 'image/png' }] }, { 'pagina-de-inicio': PAGINA })
  conSesion(EDITOR)
})

describe('cuando Payload rechaza los datos (400)', () => {
  it('cada ruta del bloque (la cuarta sección: `secciones.3.…`) llega a su campo', async () => {
    dobles.updateGlobal.mockRejectedValueOnce(
      rechazo400('secciones.3.formulario.opcionesDeServicio.1.texto', 'secciones.3.titulo'),
    )
    expect(await guardarLaSeccion(FORMULARIO_DE_CONTACTO)).toEqual({
      estado: 'invalido',
      errores: {
        opcion: { 1: 'Revisa este dato: no se pudo guardar así.' },
        titulo: 'Revisa este dato: no se pudo guardar así.',
      },
    })
    expect(dobles.revalidatePath).not.toHaveBeenCalled()
  })

  it('un dato inválido de otra sección queda como aviso que dice dónde buscarlo', async () => {
    dobles.updateGlobal.mockRejectedValueOnce(rechazo400('secciones.0.portadas.0.imagen'))
    expect(await guardarLaSeccion(FORMULARIO_DE_QUIENES)).toEqual({
      estado: 'error',
      error: ERROR_DATOS_DE_LA_PAGINA,
    })
    expect(ERROR_DATOS_DE_LA_PAGINA).not.toContain('Recarga')
  })
})

describe('cuando la cuenta no tiene permiso (403)', () => {
  it('devuelve «sin permiso» sin lanzar ni revalidar', async () => {
    dobles.updateGlobal.mockRejectedValueOnce({ status: 403 })
    expect(await guardarLaSeccion(FORMULARIO_DE_CONTACTO)).toEqual({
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
    await expect(guardarLaSeccion(FORMULARIO_DE_CONTACTO)).rejects.toBe(caida)
    dobles.findGlobal.mockRejectedValueOnce(new Error('sin conexión'))
    await expect(guardarLaSeccion(FORMULARIO_DE_QUIENES)).rejects.toThrow('sin conexión')
    expect(dobles.revalidatePath).not.toHaveBeenCalled()
  })
})
