import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  ERROR_CONTENIDO_NO_EDITABLE,
  ERROR_IMAGEN_DEL_CONTENIDO,
  ERROR_IMAGEN_INEXISTENTE,
  ERROR_PUBLICACION_CAMBIADA,
} from '../aplicacion/escritura-de-publicaciones'
import { contenidoVacio } from '@/modulos/blog/dominio/contenido-de-publicacion'
import { ERROR_CONTENIDO_NO_SOPORTADO } from '../dominio/envio-de-publicacion'
import { ERROR_DE_FORMULARIO } from '../dominio/formularios'
import {
  enlace,
  imagen,
  parrafo,
  raiz,
  texto,
} from '@/modulos/blog/dominio/prueba/contenido-de-ejemplo'
import { conSesion, dobles, EDITOR, nadaSeEscribio } from './prueba/dobles-de-payload'
import { ENVIO, prepararPublicaciones, ULTIMA_VERSION } from './prueba/publicaciones'

// El navegador no es de fiar: un contenido armado a mano, un enlace peligroso o una imagen ajena se
// rechazan sin escribir, y un contenido que el editor no admite nunca se reescribe.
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

const { guardarBorradorDeLaPublicacion, publicarLaPublicacion } = await import('./publicaciones')

beforeEach(() => {
  prepararPublicaciones()
  conSesion(EDITOR)
})

const errorDeContenido = (contenido: unknown) => ({
  estado: 'invalido',
  errores: { contenido },
})

describe('contenido hostil', () => {
  it('un nodo desconocido (script) o un enlace javascript: no se escriben', async () => {
    const script = raiz({ type: 'script', version: 1, text: 'alert(1)' })
    const peligroso = raiz(parrafo(enlace('javascript:alert(1)', false, texto('clic'))))
    for (const contenido of [script, peligroso])
      expect(await guardarBorradorDeLaPublicacion(5, { ...ENVIO, contenido })).toEqual(
        errorDeContenido(ERROR_CONTENIDO_NO_SOPORTADO),
      )
    nadaSeEscribio()
  })

  it('una imagen ajena (que no existe o no es imagen) se rechaza junto a su campo', async () => {
    for (const id of [99, 8])
      expect(
        await publicarLaPublicacion(5, {
          ...ENVIO,
          contenido: raiz(parrafo(texto('x')), imagen(id)),
        }),
      ).toEqual(errorDeContenido(ERROR_IMAGEN_DEL_CONTENIDO))
    expect(await guardarBorradorDeLaPublicacion(5, { ...ENVIO, imagen: 99 })).toEqual({
      estado: 'invalido',
      errores: { imagen: ERROR_IMAGEN_INEXISTENTE },
    })
    nadaSeEscribio()
  })

  it('un envío que no es un formulario no se escribe', async () => {
    expect(await publicarLaPublicacion(5, { ...ENVIO, etiquetas: 'igv' })).toEqual({
      estado: 'invalido',
      errores: { general: ERROR_DE_FORMULARIO },
    })
    nadaSeEscribio()
  })
})

describe('contenido guardado que el editor no admite', () => {
  const noAdmitido = {
    ...ULTIMA_VERSION,
    contenido: raiz({ type: 'block', version: 2, fields: {} }),
  }

  // `prepararPublicaciones` reinicia también la sesión.
  beforeEach(() => {
    prepararPublicaciones({ ultima: noAdmitido })
    conSesion(EDITOR)
  })

  it('se guarda el resto sin reescribir el contenido', async () => {
    const resultado = await guardarBorradorDeLaPublicacion(5, { ...ENVIO, contenido: null })
    expect(resultado.estado).toBe('guardado')
    const [llamada] = dobles.update.mock.calls[0] ?? []
    expect(llamada.data).not.toHaveProperty('contenido')
  })

  it('mandar contenido encima se rechaza sin escribir', async () => {
    expect(await guardarBorradorDeLaPublicacion(5, ENVIO)).toEqual(
      errorDeContenido(ERROR_CONTENIDO_NO_EDITABLE),
    )
    nadaSeEscribio()
  })
})

describe('reglas antes de escribir', () => {
  it('publicar sin lo obligatorio devuelve los errores por campo y no escribe', async () => {
    const incompleto = { ...ENVIO, extracto: '', categoria: null, contenido: contenidoVacio() }
    const resultado = await publicarLaPublicacion(5, incompleto)
    expect(resultado.estado === 'invalido' && Object.keys(resultado.errores).sort()).toEqual([
      'categoria',
      'contenido',
      'extracto',
    ])
    nadaSeEscribio()
  })

  it('una categoría o etiqueta que no existe se rechaza junto a su campo', async () => {
    const resultado = await guardarBorradorDeLaPublicacion(5, {
      ...ENVIO,
      categoria: 77,
      etiquetas: [2, 88],
    })
    expect(resultado.estado === 'invalido' && Object.keys(resultado.errores).sort()).toEqual([
      'categoria',
      'etiquetas',
    ])
    nadaSeEscribio()
  })

  it('un formulario viejo (otra persona guardó después) no se escribe', async () => {
    const viejo = { ...ENVIO, actualizadoEn: '2026-11-20T10:00:00.000Z' }
    expect(await publicarLaPublicacion(5, viejo)).toEqual({
      estado: 'error',
      error: ERROR_PUBLICACION_CAMBIADA,
    })
    nadaSeEscribio()
  })
})
