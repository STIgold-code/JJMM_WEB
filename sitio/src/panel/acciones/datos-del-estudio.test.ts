import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ERROR_SIN_PERMISO } from '../aplicacion/gestionar-mensajes'
import { ERROR_ESTUDIO_CAMBIADO } from '../dominio/datos-del-estudio'
import { ERROR_IMAGEN_INEXISTENTE } from '../dominio/errores-del-carrusel'
import { ERROR_DE_CELULAR } from '../dominio/respuesta-al-mensaje'
import { CONFIGURACION, FORMULARIO, MEDIOS, NUEVA_VERSION } from './prueba/datos-del-estudio'
import {
  ADMINISTRADOR,
  conSesion,
  dobles,
  EDITOR,
  nadaSeEscribio,
  reiniciarDobles,
} from './prueba/dobles-de-payload'

// «Datos del estudio» por su acción, con la guardia `exigirAdministrador` y el adaptador reales:
// solo Next y la Local API de Payload son dobles (S4.3).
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

const escrito = () => dobles.updateGlobal.mock.calls[0]?.[0]

beforeEach(() => {
  reiniciarDobles({ medios: MEDIOS }, { 'configuracion-del-sitio': CONFIGURACION })
  dobles.updateGlobal.mockResolvedValue({ ...CONFIGURACION, updatedAt: NUEVA_VERSION })
  conSesion(ADMINISTRADOR)
})

describe('guardarLosDatosDelEstudio sin sesión o sin ser administrador', () => {
  it('sin sesión lleva al ingreso y no lee ni escribe nada', async () => {
    conSesion(null)
    await expect(guardarLosDatosDelEstudio(FORMULARIO)).rejects.toThrow(
      'REDIRECCION /panel/ingreso',
    )
    expect(dobles.findGlobal).not.toHaveBeenCalled()
    nadaSeEscribio()
  })

  it('un editor recibe «sin permiso» sin leer ni escribir nada', async () => {
    conSesion(EDITOR)
    expect(await guardarLosDatosDelEstudio(FORMULARIO)).toEqual({
      estado: 'error',
      error: ERROR_SIN_PERMISO,
    })
    expect(dobles.findGlobal).not.toHaveBeenCalled()
    expect(dobles.find).not.toHaveBeenCalled()
    nadaSeEscribio()
  })
})

describe('guardarLosDatosDelEstudio con el administrador', () => {
  it('escribe una vez los cuatro grupos, sobre lo guardado y con los permisos de la cuenta', async () => {
    const estado = await guardarLosDatosDelEstudio(FORMULARIO)
    expect(estado).toMatchObject({ estado: 'guardado', actualizadoEn: NUEVA_VERSION })
    expect(dobles.updateGlobal).toHaveBeenCalledTimes(1)
    const llamada = escrito()
    expect(llamada).toMatchObject({
      slug: 'configuracion-del-sitio',
      overrideAccess: false,
      user: ADMINISTRADOR,
    })
    expect(Object.keys(llamada.data)).toEqual(['marca', 'contacto', 'redesSociales', 'seo'])
    expect(llamada.data.marca).toEqual({
      ...CONFIGURACION.marca,
      nombreComercial: 'Estudio Contable',
      lema: 'Lema nuevo',
      sello: 5,
    })
    expect(llamada.data.contacto.celularWhatsApp).toBe('922 333 444')
    expect(llamada.data.redesSociales).toEqual(FORMULARIO.redes)
    expect(dobles.revalidatePath).toHaveBeenCalledWith('/panel', 'layout')
  })

  it('lo que el formulario no edita no se manda: ni el id, ni las fechas, ni campos del navegador', async () => {
    await guardarLosDatosDelEstudio({ ...FORMULARIO, id: 99, updatedAt: 'x', rol: 'administrador' })
    const { data } = escrito()
    expect(data).not.toHaveProperty('id')
    expect(data).not.toHaveProperty('updatedAt')
    expect(data).not.toHaveProperty('rol')
    expect(data.marca.campoFuturo).toBe('se conserva')
  })

  it('un formulario desactualizado no se guarda: pide recargar y no pisa el cambio ajeno', async () => {
    reiniciarDobles(
      { medios: MEDIOS },
      { 'configuracion-del-sitio': { ...CONFIGURACION, updatedAt: NUEVA_VERSION } },
    )
    conSesion(ADMINISTRADOR)
    expect(await guardarLosDatosDelEstudio(FORMULARIO)).toEqual({
      estado: 'invalido',
      errores: { general: ERROR_ESTUDIO_CAMBIADO, desactualizada: true },
    })
    nadaSeEscribio()
  })

  it('un teléfono fijo o una imagen que no existe no llegan a Payload', async () => {
    expect(
      await guardarLosDatosDelEstudio({ ...FORMULARIO, celularWhatsApp: '01 234 5678' }),
    ).toEqual({ estado: 'invalido', errores: { celularWhatsApp: ERROR_DE_CELULAR } })
    expect(await guardarLosDatosDelEstudio({ ...FORMULARIO, seoImagen: 8 })).toEqual({
      estado: 'invalido',
      errores: { seoImagen: ERROR_IMAGEN_INEXISTENTE },
    })
    nadaSeEscribio()
  })
})
