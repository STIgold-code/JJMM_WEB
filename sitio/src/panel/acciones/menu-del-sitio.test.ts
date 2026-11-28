import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ERROR_SIN_PERMISO } from '../aplicacion/gestionar-mensajes'
import { ERROR_IMAGEN_INEXISTENTE } from '../dominio/errores-del-carrusel'
import { ERROR_MENU_CAMBIADO } from '../dominio/menu-del-sitio'
import { ERROR_DE_SECCION_INEXISTENTE } from '../dominio/validacion-del-menu-del-sitio'
import {
  ADMINISTRADOR,
  conSesion,
  dobles,
  EDITOR,
  nadaSeEscribio,
  reiniciarDobles,
} from './prueba/dobles-de-payload'
import {
  conItems,
  FORMULARIO,
  MEDIOS,
  NAVEGACION,
  NUEVA_VERSION,
  PAGINA_DE_INICIO,
  PLANES,
  SIGEFACT,
} from './prueba/menu-del-sitio'

// «Menú del sitio» por su acción, con la guardia `exigirAdministrador` y el adaptador reales: solo
// Next y la Local API de Payload son dobles (S4.3).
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

const GLOBALES = { navegacion: NAVEGACION, 'pagina-de-inicio': PAGINA_DE_INICIO }
const escrito = () => dobles.updateGlobal.mock.calls[0]?.[0]

beforeEach(() => {
  reiniciarDobles({ medios: MEDIOS }, GLOBALES)
  dobles.updateGlobal.mockResolvedValue({ ...NAVEGACION, updatedAt: NUEVA_VERSION })
  conSesion(ADMINISTRADOR)
})

describe('guardarElMenuDelSitio sin sesión o sin ser administrador', () => {
  it('sin sesión lleva al ingreso y no lee ni escribe nada', async () => {
    conSesion(null)
    await expect(guardarElMenuDelSitio(FORMULARIO)).rejects.toThrow('REDIRECCION /panel/ingreso')
    expect(dobles.findGlobal).not.toHaveBeenCalled()
    nadaSeEscribio()
  })

  it('un editor recibe «sin permiso» sin leer ni escribir nada', async () => {
    conSesion(EDITOR)
    expect(await guardarElMenuDelSitio(FORMULARIO)).toEqual({
      estado: 'error',
      error: ERROR_SIN_PERMISO,
    })
    expect(dobles.findGlobal).not.toHaveBeenCalled()
    nadaSeEscribio()
  })
})

describe('guardarElMenuDelSitio con el administrador', () => {
  it('escribe solo `items`, en el orden nuevo; las filas que existían conservan lo demás', async () => {
    const estado = await guardarElMenuDelSitio(FORMULARIO)
    expect(estado).toMatchObject({ estado: 'guardado', actualizadoEn: NUEVA_VERSION })
    const llamada = escrito()
    expect(llamada).toMatchObject({
      slug: 'navegacion',
      overrideAccess: false,
      user: ADMINISTRADOR,
    })
    expect(Object.keys(llamada.data)).toEqual(['items'])
    expect(llamada.data.items).toEqual([
      SIGEFACT,
      { ...PLANES, etiqueta: 'Nuestros planes' },
      {
        etiqueta: 'Contacto',
        tipo: 'seccion',
        destino: '#contacto',
        abrirEnNuevaPestana: false,
        imagen: null,
      },
    ])
    expect(dobles.revalidatePath).toHaveBeenCalledWith('/panel', 'layout')
  })

  it('un id de fila que no está guardado no se escribe (el navegador no elige ids)', async () => {
    await guardarElMenuDelSitio(conItems({ id: 'inventado' }))
    expect(escrito().data.items).toEqual([expect.not.objectContaining({ id: expect.anything() })])
  })

  it('un menú sin ítems se guarda: la cabecera se dibuja sin enlaces', async () => {
    expect(await guardarElMenuDelSitio(conItems())).toMatchObject({ estado: 'guardado' })
    expect(escrito().data).toEqual({ items: [] })
  })

  it('una sección que no existe en el inicio no se guarda (el enlace estaría roto)', async () => {
    expect(await guardarElMenuDelSitio(conItems({ destino: '#blog' }))).toEqual({
      estado: 'invalido',
      errores: { item: { 0: { destino: ERROR_DE_SECCION_INEXISTENTE } } },
    })
    nadaSeEscribio()
  })

  it('un logo que no existe no llega a Payload', async () => {
    expect(await guardarElMenuDelSitio(conItems({ imagen: 9 }))).toEqual({
      estado: 'invalido',
      errores: { item: { 0: { imagen: ERROR_IMAGEN_INEXISTENTE } } },
    })
    nadaSeEscribio()
  })

  it('un formulario desactualizado no se guarda: pide recargar y no pisa el cambio ajeno', async () => {
    reiniciarDobles(
      { medios: MEDIOS },
      { ...GLOBALES, navegacion: { ...NAVEGACION, updatedAt: NUEVA_VERSION } },
    )
    conSesion(ADMINISTRADOR)
    expect(await guardarElMenuDelSitio(FORMULARIO)).toEqual({
      estado: 'invalido',
      errores: { general: ERROR_MENU_CAMBIADO, desactualizada: true },
    })
    nadaSeEscribio()
  })
})
