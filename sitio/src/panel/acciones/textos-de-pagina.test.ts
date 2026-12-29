import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ERROR_SIN_PERMISO } from '../aplicacion/gestionar-mensajes'
import { ERROR_DE_FORMULARIO } from '../dominio/formularios'
import { ERROR_TEXTOS_CAMBIADOS } from '../dominio/textos-de-pagina'
import {
  ADMINISTRADOR,
  conSesion,
  dobles,
  EDITOR,
  nadaSeEscribio,
  reiniciarDobles,
} from './prueba/dobles-de-payload'

// Textos de /blog con la guardia y el adaptador reales (solo Next y la Local API son dobles). Se
// escriben solo los campos del formulario; el grupo `seo` conserva lo que tenía.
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

const { guardarLosTextosDePagina } = await import('./textos-de-pagina')

const VERSION = '2026-11-27T10:00:00.000Z'
const NUEVA = '2026-11-27T10:05:00.000Z'
const BLOG = {
  id: 1,
  titulo: 'Blog',
  introduccion: null,
  textoSinPublicaciones: 'Pronto.',
  seo: { titulo: null, descripcion: null, extraDelSeo: 'conservar' },
  updatedAt: VERSION,
}
const FORMULARIO = {
  pagina: 'blog',
  actualizadoEn: VERSION,
  titulo: 'Novedades',
  introduccion: 'Lo último en tributación.',
  textoSinPublicaciones: 'Todavía no hay publicaciones.',
  seoTitulo: '',
  seoDescripcion: 'Novedades tributarias.',
}

const escrito = () => dobles.updateGlobal.mock.calls[0]?.[0]

beforeEach(() => {
  reiniciarDobles({}, { 'pagina-del-blog': BLOG })
  dobles.updateGlobal.mockResolvedValue({ ...BLOG, updatedAt: NUEVA })
  conSesion(EDITOR)
})

describe('guardarLosTextosDePagina sin sesión (S4.3)', () => {
  it.each([null, { id: 9, rol: 'otro' }])(
    'con %o lleva al ingreso y no lee ni escribe',
    async (u) => {
      conSesion(u)
      await expect(guardarLosTextosDePagina(FORMULARIO)).rejects.toThrow(
        'REDIRECCION /admin/ingreso',
      )
      expect(dobles.findGlobal).not.toHaveBeenCalled()
      nadaSeEscribio()
    },
  )
})

describe('guardarLosTextosDePagina', () => {
  it('escribe solo los campos del blog y conserva lo que el grupo `seo` ya tenía', async () => {
    const estado = await guardarLosTextosDePagina({ ...FORMULARIO, id: 99, slug: 'navegacion' })
    expect(estado).toMatchObject({ estado: 'guardado', actualizadoEn: NUEVA })
    expect(escrito()).toEqual({
      slug: 'pagina-del-blog',
      overrideAccess: false,
      user: EDITOR,
      depth: 0,
      data: {
        titulo: 'Novedades',
        introduccion: 'Lo último en tributación.',
        textoSinPublicaciones: 'Todavía no hay publicaciones.',
        seo: { titulo: null, descripcion: 'Novedades tributarias.', extraDelSeo: 'conservar' },
      },
    })
    expect(dobles.revalidatePath).toHaveBeenCalledWith('/admin', 'layout')
  })

  it('el administrador guarda igual que el editor', async () => {
    conSesion(ADMINISTRADOR)
    expect((await guardarLosTextosDePagina({ ...FORMULARIO, introduccion: '' })).estado).toBe(
      'guardado',
    )
    expect(escrito()).toMatchObject({
      slug: 'pagina-del-blog',
      user: ADMINISTRADOR,
      data: { titulo: 'Novedades', introduccion: null },
    })
  })

  it('los textos de la guía de clientes ya no se guardan: la página no es parte del sitio', async () => {
    expect(await guardarLosTextosDePagina({ ...FORMULARIO, pagina: 'guia' })).toEqual({
      estado: 'invalido',
      errores: { general: ERROR_DE_FORMULARIO },
    })
    nadaSeEscribio()
  })

  it('un formulario desactualizado no se guarda y pide recargar', async () => {
    reiniciarDobles({}, { 'pagina-del-blog': { ...BLOG, updatedAt: NUEVA } })
    conSesion(EDITOR)
    expect(await guardarLosTextosDePagina(FORMULARIO)).toEqual({
      estado: 'invalido',
      errores: { general: ERROR_TEXTOS_CAMBIADOS },
    })
    nadaSeEscribio()
  })

  it('un texto obligatorio vacío no llega a Payload', async () => {
    expect(await guardarLosTextosDePagina({ ...FORMULARIO, titulo: ' ' })).toEqual({
      estado: 'invalido',
      errores: { titulo: 'Escribe el título.' },
    })
    nadaSeEscribio()
  })

  it('un 400 vuelve a su campo; un 403 es «sin permiso»; otro error se propaga', async () => {
    dobles.updateGlobal.mockRejectedValueOnce({
      status: 400,
      data: { errors: [{ path: 'seo.descripcion' }] },
    })
    expect(await guardarLosTextosDePagina(FORMULARIO)).toEqual({
      estado: 'invalido',
      errores: { seoDescripcion: 'Revisa este dato: no se pudo guardar así.' },
    })
    dobles.updateGlobal.mockRejectedValueOnce({ status: 403 })
    expect(await guardarLosTextosDePagina(FORMULARIO)).toEqual({
      estado: 'error',
      error: ERROR_SIN_PERMISO,
    })
    dobles.updateGlobal.mockRejectedValueOnce(new Error('sin conexión'))
    await expect(guardarLosTextosDePagina(FORMULARIO)).rejects.toThrow('sin conexión')
    expect(dobles.revalidatePath).not.toHaveBeenCalled()
  })
})
