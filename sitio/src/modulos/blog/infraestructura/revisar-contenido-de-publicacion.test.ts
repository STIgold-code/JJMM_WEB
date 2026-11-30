import { describe, expect, it } from 'vitest'

import { contenidoVacio } from '../dominio/contenido-de-publicacion'
import {
  CONTENIDO_COMPLETO,
  enlace,
  imagen,
  parrafo,
  raiz,
  texto,
  titulo,
} from '../dominio/prueba/contenido-de-ejemplo'
import {
  ContenidoNoAdmitidoError,
  ERROR_DE_CONTENIDO_GRANDE,
  ERROR_DE_CONTENIDO_NO_ADMITIDO,
  revisarContenidoDePublicacion,
} from './revisar-contenido-de-publicacion'

type Datos = Record<string, unknown>

const guardar = (data: Datos, originalDoc?: Datos) =>
  revisarContenidoDePublicacion({
    collection: {} as never,
    context: {},
    data,
    operation: originalDoc ? 'update' : 'create',
    originalDoc: originalDoc as never,
    req: {} as never,
  })

function capturar(accion: () => unknown): unknown {
  try {
    accion()
  } catch (error) {
    return error
  }
  return null
}

const CON_H4 = raiz({ ...titulo('h3', texto('Cuarto nivel')), tag: 'h4' })
const CON_JAVASCRIPT = raiz(parrafo(enlace('javascript:alert(1)', false, texto('clic'))))
const CON_OTRA_COLECCION = raiz({ ...imagen(7), relationTo: 'publicaciones' })

describe('revisarContenidoDePublicacion', () => {
  it('acepta todo lo que produce el editor del panel, publicado o en borrador', () => {
    for (const contenido of [CONTENIDO_COMPLETO, contenidoVacio()]) {
      const datos = { contenido, _status: 'draft' }
      expect(guardar(datos)).toBe(datos)
      expect(guardar({ ...datos, _status: 'published' }, { contenido: null })).toBeTruthy()
    }
  })

  it.each([
    ['un título de nivel 4', CON_H4],
    ['un enlace javascript:', CON_JAVASCRIPT],
    ['una imagen que no es de medios', CON_OTRA_COLECCION],
    ['un objeto que no es Lexical', { html: '<p>hola</p>' }],
  ])('rechaza (400 en «contenido») %s, también en un borrador', (_caso, contenido) => {
    expect(() => guardar({ contenido, _status: 'draft' })).toThrow(ContenidoNoAdmitidoError)
    expect(capturar(() => guardar({ contenido }, { contenido: CONTENIDO_COMPLETO }))).toMatchObject(
      {
        status: 400,
        message: ERROR_DE_CONTENIDO_NO_ADMITIDO,
        data: { errors: [{ path: 'contenido' }] },
      },
    )
  })

  it('rechaza un contenido demasiado grande con su propio mensaje', () => {
    const enorme = raiz(parrafo(texto('x'.repeat(100_001))))
    expect(() => guardar({ contenido: enorme })).toThrow(ERROR_DE_CONTENIDO_GRANDE)
  })

  it('deja pasar el contenido guardado que no cambia, aunque no cumpla (lo anterior a la regla)', () => {
    const anterior = { contenido: CON_H4 }
    const datos = { titulo: 'Nuevo título', contenido: structuredClone(CON_H4) }
    expect(guardar(datos, anterior)).toBe(datos)
  })

  it('no exige contenido cuando no llega (por ejemplo, despublicar)', () => {
    expect(guardar({ _status: 'draft' }, { contenido: CON_H4 })).toEqual({ _status: 'draft' })
    expect(guardar({ contenido: null })).toEqual({ contenido: null })
  })
})
