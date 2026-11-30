import type { PayloadRequest, RequestContext } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import {
  ERROR_DEGRADAR_AL_ULTIMO,
  ERROR_ELIMINAR_AL_ULTIMO,
} from '../dominio/reglas-de-administradores'
import {
  protegerAlUltimoAdministradorAlCambiar,
  protegerAlUltimoAdministradorAlEliminar,
  UltimoAdministradorError,
} from './proteger-al-ultimo-administrador'

// Petición mínima: los hooks usan `req.payload.count`, `findByID`, la sesión de la transacción
// (`db.sessions`) y `transactionID`. Se declara como `PayloadRequest` porque armar una real
// exige una instancia de Payload.
function peticion({ otros = 0, rol = 'administrador' }: { otros?: number; rol?: string } = {}) {
  const contar = vi.fn().mockResolvedValue({ totalDocs: otros })
  const buscar = vi.fn().mockResolvedValue(rol === 'ninguna' ? null : { id: 7, rol })
  const ejecutar = vi.fn().mockResolvedValue(undefined)
  const req = {
    transactionID: 'tx-1',
    payload: {
      count: contar,
      findByID: buscar,
      db: { sessions: { 'tx-1': { db: { execute: ejecutar } } } },
    },
  } as unknown as PayloadRequest
  return { req, contar, buscar, ejecutar }
}

const cambiar = (
  req: PayloadRequest,
  { antes, despues, context = {} }: { antes: string; despues?: string; context?: RequestContext },
) =>
  protegerAlUltimoAdministradorAlCambiar({
    collection: {} as never,
    context,
    data: despues === undefined ? { nombre: 'Gerencia' } : { rol: despues },
    operation: 'update',
    originalDoc: { id: 7, rol: antes } as never,
    req,
  })

const eliminar = (req: PayloadRequest, id: number, context: RequestContext = {}) =>
  protegerAlUltimoAdministradorAlEliminar({ id, req, collection: {} as never, context })

describe('protegerAlUltimoAdministradorAlCambiar', () => {
  it('el último administrador no pasa a editor: 400 en «rol» con el mensaje en español', async () => {
    const { req } = peticion({ otros: 0 })
    const intento = cambiar(req, { antes: 'administrador', despues: 'editor' })
    await expect(intento).rejects.toBeInstanceOf(UltimoAdministradorError)
    await expect(cambiar(req, { antes: 'administrador', despues: 'editor' })).rejects.toMatchObject(
      {
        status: 400,
        message: ERROR_DEGRADAR_AL_ULTIMO,
        data: { errors: [{ path: 'rol', message: ERROR_DEGRADAR_AL_ULTIMO }] },
      },
    )
  })

  it('cuenta los demás administradores dentro de la transacción y con el candado tomado', async () => {
    const { req, contar, ejecutar } = peticion({ otros: 1 })
    const datos = await cambiar(req, { antes: 'administrador', despues: 'editor' })
    expect(datos).toEqual({ rol: 'editor' })
    expect(ejecutar).toHaveBeenCalledOnce()
    expect(contar).toHaveBeenCalledWith({
      collection: 'usuarios',
      where: { and: [{ rol: { equals: 'administrador' } }, { id: { not_in: [7] } }] },
      overrideAccess: true,
      req,
    })
    expect(ejecutar.mock.invocationCallOrder[0]).toBeLessThan(
      contar.mock.invocationCallOrder[0] ?? 0,
    )
  })

  it('sin quitar un administrador no consulta la base', async () => {
    const { req, contar, ejecutar } = peticion({ otros: 0 })
    await cambiar(req, { antes: 'administrador' })
    await cambiar(req, { antes: 'administrador', despues: 'administrador' })
    await cambiar(req, { antes: 'editor', despues: 'administrador' })
    expect(contar).not.toHaveBeenCalled()
    expect(ejecutar).not.toHaveBeenCalled()
  })

  it('al crear una cuenta no aplica (el primer usuario sigue siendo administrador)', async () => {
    const { req, contar } = peticion({ otros: 0 })
    const datos = { rol: 'editor' }
    const resultado = await protegerAlUltimoAdministradorAlCambiar({
      collection: {} as never,
      context: {},
      data: datos,
      operation: 'create',
      req,
    })
    expect(resultado).toBe(datos)
    expect(contar).not.toHaveBeenCalled()
  })
})

describe('protegerAlUltimoAdministradorAlEliminar', () => {
  it('el último administrador no se elimina', async () => {
    const { req } = peticion({ otros: 0 })
    await expect(eliminar(req, 7)).rejects.toMatchObject({
      status: 400,
      message: ERROR_ELIMINAR_AL_ULTIMO,
    })
  })

  it('con otro administrador, o si es un editor, se elimina', async () => {
    await expect(eliminar(peticion({ otros: 1 }).req, 7)).resolves.toBeUndefined()
    const { req, contar } = peticion({ rol: 'editor' })
    await expect(eliminar(req, 7)).resolves.toBeUndefined()
    expect(contar).not.toHaveBeenCalled()
  })

  it('una cuenta que ya no existe no tiene nada que proteger', async () => {
    const { req, contar } = peticion({ rol: 'ninguna' })
    await expect(eliminar(req, 7)).resolves.toBeUndefined()
    expect(contar).not.toHaveBeenCalled()
  })

  it('en un borrado masivo, cada conteo descuenta las cuentas ya anotadas en la petición', async () => {
    const { req, contar } = peticion({ otros: 1 })
    const context: RequestContext = {}
    await eliminar(req, 7, context)
    await eliminar(req, 9, context)
    expect(contar.mock.calls[1]?.[0]).toMatchObject({
      where: { and: [{ rol: { equals: 'administrador' } }, { id: { not_in: [7, 9] } }] },
    })
  })

  it('sin transacción no hay candado, pero la regla se aplica igual', async () => {
    const { req, ejecutar } = peticion({ otros: 0 })
    const sinTransaccion = { ...req, transactionID: undefined } as unknown as PayloadRequest
    await expect(eliminar(sinTransaccion, 7)).rejects.toBeInstanceOf(UltimoAdministradorError)
    expect(ejecutar).not.toHaveBeenCalled()
  })
})
