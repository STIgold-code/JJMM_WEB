import { describe, expect, it } from 'vitest'

import { contenidoVacio } from '@/modulos/blog/dominio/contenido-de-publicacion'
import { ERROR_CONTENIDO_NO_SOPORTADO } from './envio-de-publicacion'
import { ERROR_DE_FORMULARIO } from './formularios'
import { CONTENIDO_COMPLETO, raiz } from '@/modulos/blog/dominio/prueba/contenido-de-ejemplo'
import { validarPublicacion } from './validacion-de-publicacion'

const ENVIO = {
  titulo: ' Cierre del mes ',
  slug: '',
  extracto: 'Lo que necesitamos para cerrar tu contabilidad.',
  imagen: 4,
  categoria: 1,
  etiquetas: [2, '3'],
  fecha: '2026-11-28T09:30',
  seoTitulo: '',
  seoDescripcion: '',
  contenido: CONTENIDO_COMPLETO,
  actualizadoEn: '2026-11-27T10:00:00.000Z',
}

describe('validarPublicacion al publicar', () => {
  it('acepta un envío completo: dirección del título, fecha de Lima, imágenes del contenido', () => {
    const resultado = validarPublicacion(ENVIO, 'publicar')
    expect(resultado).toEqual({
      valido: true,
      datos: {
        titulo: 'Cierre del mes',
        slug: 'cierre-del-mes',
        extracto: 'Lo que necesitamos para cerrar tu contabilidad.',
        imagen: 4,
        categoria: 1,
        etiquetas: [2, 3],
        fechaDePublicacion: '2026-11-28T14:30:00.000Z',
        seo: { titulo: null, descripcion: null },
        contenido: CONTENIDO_COMPLETO,
        imagenesDelContenido: [7],
        actualizadoEn: '2026-11-27T10:00:00.000Z',
      },
    })
  })

  it('exige extracto, categoría y contenido con texto, con el error en su campo', () => {
    const vacio = { ...ENVIO, extracto: '', categoria: null, contenido: contenidoVacio() }
    expect(validarPublicacion(vacio, 'publicar')).toEqual({
      valido: false,
      errores: {
        extracto: 'Escribe el extracto antes de publicar.',
        categoria: 'Elige la categoría antes de publicar.',
        contenido: 'Escribe el contenido antes de publicar. Un borrador sí se puede guardar vacío.',
      },
    })
  })
})

describe('validarPublicacion al guardar un borrador', () => {
  it('deja incompleto lo que Payload permite en un borrador', () => {
    const borrador = { ...ENVIO, extracto: '', categoria: null, contenido: contenidoVacio() }
    expect(validarPublicacion(borrador, 'borrador').valido).toBe(true)
  })

  it('pide título y una dirección válida también en un borrador', () => {
    const resultado = validarPublicacion({ ...ENVIO, titulo: '¿?', slug: '' }, 'borrador')
    expect(resultado.valido).toBe(false)
    if (resultado.valido) return
    expect(Object.keys(resultado.errores)).toEqual(['slug'])
    const sinTitulo = validarPublicacion({ ...ENVIO, titulo: '  ' }, 'borrador')
    expect(sinTitulo.valido ? null : sinTitulo.errores.titulo).toMatch(/Escribe el título/)
  })

  it('rechaza un contenido con nodos que el editor no admite', () => {
    const hostil = { ...ENVIO, contenido: raiz({ type: 'script', version: 1 }) }
    expect(validarPublicacion(hostil, 'borrador')).toEqual({
      valido: false,
      errores: { contenido: ERROR_CONTENIDO_NO_SOPORTADO },
    })
  })

  it('con contenido `null` deja el guardado tal cual', () => {
    const resultado = validarPublicacion({ ...ENVIO, contenido: null }, 'publicar')
    expect(resultado.valido && resultado.datos.contenido).toBeNull()
  })

  it('pone el error en su campo: fecha inexistente, textos largos', () => {
    const resultado = validarPublicacion(
      {
        ...ENVIO,
        fecha: '2026-02-30T10:00',
        seoDescripcion: 'a'.repeat(161),
        extracto: 'b'.repeat(301),
      },
      'borrador',
    )
    expect(resultado.valido ? [] : Object.keys(resultado.errores).sort()).toEqual([
      'extracto',
      'fecha',
      'seoDescripcion',
    ])
  })
})

describe('validarPublicacion ante un envío hostil', () => {
  it('rechaza el formulario entero si una pieza no tiene la forma esperada', () => {
    const hostiles = [
      null,
      [],
      { ...ENVIO, titulo: 5 },
      { ...ENVIO, imagen: 'abc' },
      { ...ENVIO, categoria: -1 },
      { ...ENVIO, etiquetas: [1, 1] },
      { ...ENVIO, etiquetas: 'igv' },
      { ...ENVIO, etiquetas: Array.from({ length: 21 }, (_, i) => i + 1) },
      { ...ENVIO, fecha: 20261128 },
      { ...ENVIO, contenido: 'texto' },
      { ...ENVIO, actualizadoEn: 'ayer' },
    ]
    for (const envio of hostiles)
      expect(validarPublicacion(envio, 'borrador')).toEqual({
        valido: false,
        errores: { general: ERROR_DE_FORMULARIO },
      })
  })
})
