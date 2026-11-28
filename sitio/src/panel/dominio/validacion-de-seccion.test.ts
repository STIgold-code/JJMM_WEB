import { describe, expect, it } from 'vitest'

import { MENSAJE_SIN_MONTOS } from '@/modulos/planes/dominio/inclusion-de-plan'

import { ERROR_DE_FORMULARIO } from './formularios'
import { ERROR_DE_ANCLA, ERROR_TITULO_VACIO, validarSeccion } from './validacion-de-seccion'
import { ERROR_DE_VALOR_DE_CIFRA, ERROR_SIN_PRESENTACION } from './validacion-de-quienes-somos'

const VERSION = '2026-11-27T10:00:00.000Z'
const SOBRE = { seccion: 'abc', actualizadoEn: VERSION, titulo: ' Título ', bajada: '', ancla: '' }

const PLANES = {
  ...SOBRE,
  tipo: 'planes',
  encabezadoDeCaracteristicas: 'Qué incluye',
  textoDelBoton: 'Solicitar',
  notaAlPie: 'Precio de cada plan: consultar.',
}
const QUIENES = {
  ...SOBRE,
  tipo: 'quienes-somos',
  cifras: [{ prefijo: 'Más de', valor: '100', sufijo: '', descripcion: 'clientes' }],
  presentacion: [
    [
      { texto: 'Somos ', resaltado: false },
      { texto: 'JJMM', resaltado: true },
    ],
  ],
}
const CONTACTO = {
  ...SOBRE,
  tipo: 'contacto',
  formularioTitulo: 'Escríbenos',
  formularioTexto: '',
  formularioBoton: 'Enviar por WhatsApp',
  opciones: ['Asesoría tributaria'],
  comoLlegar: 'Cómo llegar',
  botonDelMapa: '',
  fotoDelMapa: null,
}

describe('validarSeccion', () => {
  it('acepta una sección de planes y recorta los textos', () => {
    expect(validarSeccion(PLANES)).toEqual({
      valido: true,
      datos: {
        seccion: 'abc',
        actualizadoEn: VERSION,
        encabezado: { titulo: 'Título', bajada: null, ancla: '' },
        contenido: {
          tipo: 'planes',
          encabezadoDeCaracteristicas: 'Qué incluye',
          textoDelBoton: 'Solicitar',
          notaAlPie: 'Precio de cada plan: consultar.',
        },
      },
    })
  })

  it('ningún texto de «Nuestros planes» publica montos', () => {
    const conMontos = { ...PLANES, titulo: 'Desde S/ 150', notaAlPie: 'US$ 40 al mes' }
    expect(validarSeccion(conMontos)).toEqual({
      valido: false,
      errores: { titulo: MENSAJE_SIN_MONTOS, notaAlPie: MENSAJE_SIN_MONTOS },
    })
  })

  it('exige el título y un ancla con la regla del bloque', () => {
    expect(validarSeccion({ ...PLANES, titulo: '  ', ancla: '#Planes' })).toEqual({
      valido: false,
      errores: { titulo: ERROR_TITULO_VACIO, ancla: ERROR_DE_ANCLA },
    })
  })

  it('lee las cifras como números enteros y la presentación como párrafos', () => {
    const resultado = validarSeccion(QUIENES)
    expect(resultado).toMatchObject({
      valido: true,
      datos: {
        contenido: {
          tipo: 'quienes-somos',
          cifras: [{ prefijo: 'Más de', valor: 100, sufijo: null, descripcion: 'clientes' }],
          presentacion: [
            [
              { texto: 'Somos ', resaltado: false },
              { texto: 'JJMM', resaltado: true },
            ],
          ],
        },
      },
    })
  })

  it('marca cada cifra por su posición y exige la presentación', () => {
    const malas = {
      ...QUIENES,
      cifras: [QUIENES.cifras[0], { prefijo: '', valor: '1,5', sufijo: '', descripcion: '' }],
      presentacion: [[{ texto: '   ', resaltado: false }]],
    }
    expect(validarSeccion(malas)).toEqual({
      valido: false,
      errores: {
        cifra: {
          1: { valor: ERROR_DE_VALOR_DE_CIFRA, descripcion: 'Escribe qué cuenta esta cifra.' },
        },
        presentacion: ERROR_SIN_PRESENTACION,
      },
    })
  })

  it('«Contáctanos» exige al menos una opción y acepta la foto vacía', () => {
    expect(validarSeccion(CONTACTO)).toMatchObject({
      valido: true,
      datos: {
        contenido: {
          formulario: { texto: null, opcionesDeServicio: ['Asesoría tributaria'] },
          canales: { comoLlegar: 'Cómo llegar', botonDelMapa: null, fotoDelMapa: null },
        },
      },
    })
    expect(validarSeccion({ ...CONTACTO, opciones: [] })).toEqual({
      valido: false,
      errores: { opciones: 'Deja al menos una opción: el formulario la pide.' },
    })
  })

  it('«Nuestros servicios» exige la imagen de la rueda', () => {
    const sinRueda = { ...SOBRE, tipo: 'servicios', imagenDeLaRueda: null, textoDelBoton: 'Ver' }
    expect(validarSeccion(sinRueda)).toEqual({
      valido: false,
      errores: { imagenDeLaRueda: 'Elige la imagen de la rueda.' },
    })
  })

  it.each([
    ['sin forma', 'hola'],
    ['un tipo que no se edita así', { ...PLANES, tipo: 'carrusel-de-portadas' }],
    ['sin versión', { ...PLANES, actualizadoEn: null }],
    ['un id con otra forma', { ...PLANES, seccion: '../x' }],
    ['cifras que no son una lista', { ...QUIENES, cifras: 'x' }],
    ['una presentación con HTML en vez de párrafos', { ...QUIENES, presentacion: '<p>x</p>' }],
    ['una imagen que no es un id', { ...CONTACTO, fotoDelMapa: 'a.png' }],
  ])('rechaza un formulario %s', (_, entrada) => {
    expect(validarSeccion(entrada)).toEqual({
      valido: false,
      errores: { general: ERROR_DE_FORMULARIO },
    })
  })
})
