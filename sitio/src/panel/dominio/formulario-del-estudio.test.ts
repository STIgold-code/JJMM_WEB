import { describe, expect, it } from 'vitest'

import {
  agregarRed,
  type EstudioGuardado,
  erroresEnVivoDelEstudio,
  formularioDelEstudio,
  formularioDelEstudioParaGuardar,
  hayCambiosEnElEstudio,
} from './formulario-del-estudio'

const LOGO = {
  id: 3,
  url: '/api/medios/file/logo.png',
  alt: 'Logo',
  nombre: 'logo.png',
  ancho: 200,
  alto: 80,
}

const GUARDADO: EstudioGuardado = {
  nombreComercial: 'Estudio Contable JJMM',
  razonSocial: 'Estudio Contable JJMM S.A.C.',
  grupo: '',
  lema: '',
  logo: LOGO,
  sello: null,
  correo: 'estudio@correo.pe',
  celularWhatsApp: '900 111 222',
  celularDeLlamadas: '911 222 333',
  mensajeWhatsApp: 'Hola',
  textoDelBotonFlotante: 'Escríbenos',
  redes: [
    { red: 'facebook', url: 'https://www.facebook.com/estudio' },
    { red: 'youtube', url: 'https://www.youtube.com/estudio' },
  ],
  seoTitulo: 'Estudio',
  seoDescripcion: 'Descripción',
  seoImagen: null,
}
const VERSION = '2026-11-28T10:00:00.000Z'

describe('formulario de los datos del estudio', () => {
  it('cada red lleva una clave estable; al guardar se mandan los ids de las imágenes', () => {
    const formulario = formularioDelEstudio(GUARDADO)
    expect(formulario.redes.map((r) => r.clave)).toEqual([1, 2])
    expect(formularioDelEstudioParaGuardar(formulario, VERSION)).toEqual({
      ...GUARDADO,
      logo: 3,
      sello: null,
      seoImagen: null,
      actualizadoEn: VERSION,
    })
  })

  it('«Agregar red» propone la primera red que todavía no está', () => {
    const formulario = agregarRed(formularioDelEstudio(GUARDADO))
    expect(formulario.redes.at(-1)).toEqual({ clave: 3, red: 'x', url: '' })
  })

  it('hay cambios solo si cambia lo que se guardaría (los espacios a los lados no cuentan)', () => {
    const original = formularioDelEstudio(GUARDADO)
    expect(hayCambiosEnElEstudio(original, { ...original, lema: '  ' })).toBe(false)
    expect(hayCambiosEnElEstudio(original, { ...original, lema: 'Nuevo lema' })).toBe(true)
    expect(hayCambiosEnElEstudio(original, { ...original, logo: { ...LOGO, id: 9 } })).toBe(true)
    expect(
      hayCambiosEnElEstudio(original, { ...original, redes: [...original.redes].reverse() }),
    ).toBe(true)
  })

  it('marca en vivo una red repetida', () => {
    const formulario = formularioDelEstudio({
      ...GUARDADO,
      redes: [...GUARDADO.redes, { red: 'facebook', url: 'https://www.facebook.com/otra' }],
    })
    expect(erroresEnVivoDelEstudio(formulario)).toEqual({
      red: { 2: { red: 'Esta red ya está en la lista.' } },
    })
  })
})
