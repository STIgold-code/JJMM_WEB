import { describe, expect, it } from 'vitest'

import { ERROR_DE_FORMULARIO } from './formularios'
import { ERROR_DE_CELULAR, ERROR_DE_CORREO } from './respuesta-al-mensaje'
import {
  ERROR_DE_LOGO_DEL_ESTUDIO,
  ERROR_DE_RED_REPETIDA,
  ERROR_DE_URL_DE_RED,
  erroresDeImagenesDelEstudio,
  idsDeImagenesDelEstudio,
  validarDatosDelEstudio,
} from './validacion-de-datos-del-estudio'

const VERSION = '2026-11-28T10:00:00.000Z'
const FORMULARIO = {
  actualizadoEn: VERSION,
  nombreComercial: ' Estudio Contable JJMM ',
  razonSocial: 'Estudio Contable JJMM S.A.C.',
  grupo: '',
  lema: 'Lema',
  logo: 3,
  sello: '5',
  correo: 'estudio@correo.pe',
  celularWhatsApp: '900111222',
  celularDeLlamadas: '911 222 333',
  mensajeWhatsApp: 'Hola',
  textoDelBotonFlotante: 'Escríbenos',
  redes: [{ red: 'facebook', url: 'https://www.facebook.com/estudio' }],
  seoTitulo: 'Estudio',
  seoDescripcion: 'Descripción',
  seoImagen: null,
}

describe('validarDatosDelEstudio', () => {
  it('devuelve los grupos de la global, con textos recortados y celulares con su formato', () => {
    expect(validarDatosDelEstudio(FORMULARIO)).toEqual({
      valido: true,
      datos: {
        actualizadoEn: VERSION,
        marca: {
          nombreComercial: 'Estudio Contable JJMM',
          razonSocial: 'Estudio Contable JJMM S.A.C.',
          grupo: null,
          lema: 'Lema',
          logo: 3,
          sello: 5,
        },
        contacto: {
          correo: 'estudio@correo.pe',
          celularWhatsApp: '900 111 222',
          celularDeLlamadas: '911 222 333',
          mensajeWhatsApp: 'Hola',
          textoDelBotonFlotante: 'Escríbenos',
        },
        redes: [{ red: 'facebook', url: 'https://www.facebook.com/estudio' }],
        seo: { titulo: 'Estudio', descripcion: 'Descripción', imagen: null },
      },
    })
  })

  it('rechaza teléfonos fijos y correos inválidos junto a su campo', () => {
    const resultado = validarDatosDelEstudio({
      ...FORMULARIO,
      celularWhatsApp: '01 234 5678',
      celularDeLlamadas: '',
      correo: 'sin-arroba',
    })
    expect(resultado).toEqual({
      valido: false,
      errores: {
        celularWhatsApp: ERROR_DE_CELULAR,
        celularDeLlamadas: expect.any(String),
        correo: ERROR_DE_CORREO,
      },
    })
  })

  it('lo que el sitio necesita para dibujar su cabecera y su pie no se puede vaciar', () => {
    const vacio = validarDatosDelEstudio({
      ...FORMULARIO,
      nombreComercial: ' ',
      razonSocial: '',
      logo: null,
      mensajeWhatsApp: '',
      textoDelBotonFlotante: '',
      seoTitulo: '',
      seoDescripcion: '',
    })
    expect(vacio.valido).toBe(false)
    if (vacio.valido) return
    expect(Object.keys(vacio.errores).sort()).toEqual(
      [
        'logo',
        'mensajeWhatsApp',
        'nombreComercial',
        'razonSocial',
        'seoDescripcion',
        'seoTitulo',
        'textoDelBotonFlotante',
      ].sort(),
    )
    expect(vacio.errores.logo).toBe(ERROR_DE_LOGO_DEL_ESTUDIO)
  })

  it('las redes: una por red, con dirección https', () => {
    const resultado = validarDatosDelEstudio({
      ...FORMULARIO,
      redes: [
        { red: 'facebook', url: 'https://www.facebook.com/estudio' },
        { red: 'facebook', url: 'http://www.facebook.com/otra' },
      ],
    })
    expect(resultado).toEqual({
      valido: false,
      errores: { red: { 1: { red: ERROR_DE_RED_REPETIDA, url: ERROR_DE_URL_DE_RED } } },
    })
  })

  it('la descripción para Google tiene hasta 160 caracteres', () => {
    expect(
      validarDatosDelEstudio({ ...FORMULARIO, seoDescripcion: 'a'.repeat(161) }),
    ).toMatchObject({ valido: false, errores: { seoDescripcion: expect.stringContaining('160') } })
  })

  it('lo que no tiene la forma del formulario no se lee (datos hostiles)', () => {
    const general = { valido: false, errores: { general: ERROR_DE_FORMULARIO } }
    expect(validarDatosDelEstudio(null)).toEqual(general)
    expect(validarDatosDelEstudio({ ...FORMULARIO, logo: 'x' })).toEqual(general)
    expect(validarDatosDelEstudio({ ...FORMULARIO, redes: [{ red: 'myspace', url: '' }] })).toEqual(
      general,
    )
    expect(validarDatosDelEstudio({ ...FORMULARIO, correo: 7 })).toEqual(general)
    expect(validarDatosDelEstudio({ ...FORMULARIO, actualizadoEn: 'ayer' })).toEqual(general)
  })
})

describe('imágenes de los datos del estudio', () => {
  it('lista las elegidas y marca las que no existen o no son imágenes', () => {
    const validado = validarDatosDelEstudio({ ...FORMULARIO, seoImagen: 8 })
    if (!validado.valido) throw new Error('el formulario de prueba es válido')
    expect(idsDeImagenesDelEstudio(validado.datos)).toEqual([3, 5, 8])
    expect(erroresDeImagenesDelEstudio(validado.datos, new Set([3, 8]))).toEqual({
      sello: expect.any(String),
    })
    expect(erroresDeImagenesDelEstudio(validado.datos, new Set([3, 5, 8]))).toBeNull()
  })
})
