import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  ADMINISTRADOR,
  conSesion,
  dobles,
  EDITOR,
  nadaSeEscribio,
} from './prueba/dobles-de-payload'
import { ENVIO, prepararPublicaciones } from './prueba/publicaciones'

// Acciones de publicaciones con la guardia y el adaptador reales (solo Next y la Local API son
// dobles): sin sesión nada se escribe, y cada escritura usa el mecanismo de borradores de Payload
// con los permisos de la sesión.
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

beforeEach(() => prepararPublicaciones())

describe('sin sesión', () => {
  it('ninguna acción escribe: la guardia redirige al ingreso antes de tocar Payload', async () => {
    conSesion(null)
    const intentos = [
      () => acciones.guardarBorradorDeLaPublicacion(null, ENVIO),
      () => acciones.publicarLaPublicacion(5, ENVIO),
      () => acciones.despublicarLaPublicacion(5),
      () => acciones.eliminarLaPublicacion(5),
    ]
    for (const intento of intentos)
      await expect(intento()).rejects.toThrow('REDIRECCION /admin/ingreso')
    nadaSeEscribio()
  })
})

describe('guardar borrador', () => {
  it('una publicación nueva se crea como borrador de Payload (sin validar lo obligatorio)', async () => {
    conSesion(EDITOR)
    const resultado = await acciones.guardarBorradorDeLaPublicacion(null, {
      ...ENVIO,
      actualizadoEn: null,
    })
    expect(resultado).toMatchObject({
      estado: 'guardado',
      aviso: { titulo: 'Borrador guardado' },
      publicacion: { id: 9, estado: 'borrador', slugPublico: null },
    })
    expect(dobles.create).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'publicaciones',
        draft: true,
        overrideAccess: false,
        user: EDITOR,
        data: expect.objectContaining({
          _status: 'draft',
          fechaDePublicacion: '2026-11-18T14:00:00.000Z',
        }),
      }),
    )
    expect(dobles.revalidatePath).toHaveBeenCalledWith('/admin', 'layout')
  })

  it('sobre una publicada guarda una versión borrador y no cambia lo público', async () => {
    prepararPublicaciones({ publica: 'published' })
    conSesion(EDITOR)
    const resultado = await acciones.guardarBorradorDeLaPublicacion(5, ENVIO)
    expect(resultado).toMatchObject({ publicacion: { estado: 'publicada-con-cambios' } })
    expect(dobles.update).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 5,
        draft: true,
        data: expect.objectContaining({ _status: 'draft' }),
      }),
    )
  })
})

describe('publicar y despublicar', () => {
  it('un editor publica: `_status` publicado y sin `draft`, así Payload valida y actualiza lo público', async () => {
    conSesion(EDITOR)
    const resultado = await acciones.publicarLaPublicacion(5, ENVIO)
    expect(resultado).toMatchObject({
      estado: 'guardado',
      aviso: { titulo: 'Publicación publicada' },
      publicacion: { estado: 'publicada', slugPublico: 'cierre-del-mes' },
    })
    const [llamada] = dobles.update.mock.calls[0] ?? []
    expect(llamada).toMatchObject({ id: 5, data: { _status: 'published' }, overrideAccess: false })
    expect(llamada).not.toHaveProperty('draft')
    expect(Object.keys(llamada.data).sort()).toEqual([
      '_status',
      'categoria',
      'contenido',
      'etiquetas',
      'extracto',
      'fechaDePublicacion',
      'imagen',
      'seo',
      'slug',
      'titulo',
    ])
  })

  it('despublicar vuelve la fila principal a borrador', async () => {
    prepararPublicaciones({ publica: 'published' })
    conSesion(EDITOR)
    expect(await acciones.despublicarLaPublicacion(5)).toMatchObject({
      estado: 'guardado',
      publicacion: { estado: 'borrador', slugPublico: null },
    })
    expect(dobles.update).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 5,
        data: { _status: 'draft' },
        overrideAccess: false,
        user: EDITOR,
      }),
    )
  })
})

describe('eliminar', () => {
  it('un editor no puede eliminar: no llega a Payload', async () => {
    conSesion(EDITOR)
    expect((await acciones.eliminarLaPublicacion(5)).ok).toBe(false)
    nadaSeEscribio()
  })

  it('el administrador elimina con los permisos de la sesión', async () => {
    conSesion(ADMINISTRADOR)
    expect(await acciones.eliminarLaPublicacion(5)).toMatchObject({
      ok: true,
      aviso: { titulo: 'Publicación eliminada' },
    })
    expect(dobles.delete).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'publicaciones',
        id: 5,
        overrideAccess: false,
        user: ADMINISTRADOR,
      }),
    )
  })
})
