import { describe, expect, it } from 'vitest'

import { erroresDePayloadDeLaSeccion } from './errores-de-seccion'
import {
  formularioDeSeccion,
  hayCambiosEnLaSeccion,
  seccionParaGuardar,
} from './formulario-de-seccion'
import type { SeccionParaEditar } from './seccion-del-inicio'
import { validarSeccion } from './validacion-de-seccion'

const VERSION = '2026-11-27T10:00:00.000Z'
const FOTO = {
  id: 4,
  url: '/api/medios/file/m.webp',
  alt: 'Equipo',
  nombre: 'm.webp',
  ancho: 1,
  alto: 1,
}

const CONTACTO: SeccionParaEditar = {
  id: 'con7',
  actualizadoEn: VERSION,
  encabezado: { titulo: 'Contáctanos', bajada: null, ancla: 'contacto' },
  contenido: {
    tipo: 'contacto',
    formulario: {
      titulo: 'Escríbenos',
      texto: null,
      textoDelBoton: 'Enviar',
      opciones: ['A', 'B'],
    },
    canales: { comoLlegar: 'Cómo llegar', botonDelMapa: null, fotoDelMapa: FOTO },
  },
}

const QUIENES: SeccionParaEditar = {
  id: 'qui2',
  actualizadoEn: VERSION,
  encabezado: { titulo: 'Quiénes somos', bajada: 'Hola', ancla: null },
  contenido: {
    tipo: 'quienes-somos',
    cifras: [{ prefijo: null, valor: 20, sufijo: 'años', descripcion: 'de experiencia' }],
    presentacion: { soportado: true, parrafos: [[{ texto: 'Somos', resaltado: false }]] },
  },
}

describe('formulario de una sección', () => {
  it('lo guardado, pasado por el formulario, vuelve a validar igual (contacto)', () => {
    const enviado = seccionParaGuardar(formularioDeSeccion(CONTACTO), 'con7', VERSION)
    expect(enviado).toMatchObject({ opciones: ['A', 'B'], fotoDelMapa: 4, botonDelMapa: '' })
    expect(validarSeccion(enviado)).toMatchObject({
      valido: true,
      datos: {
        encabezado: { titulo: 'Contáctanos', bajada: null, ancla: 'contacto' },
        contenido: {
          formulario: { titulo: 'Escríbenos', texto: null, opcionesDeServicio: ['A', 'B'] },
          canales: { comoLlegar: 'Cómo llegar', botonDelMapa: null, fotoDelMapa: 4 },
        },
      },
    })
  })

  it('las cifras se escriben como texto y vuelven como número', () => {
    const formulario = formularioDeSeccion(QUIENES)
    expect(formulario.contenido).toMatchObject({
      cifras: [{ clave: 1, prefijo: '', valor: '20', sufijo: 'años' }],
    })
    const enviado = seccionParaGuardar(formulario, 'qui2', VERSION)
    expect(validarSeccion(enviado)).toMatchObject({
      valido: true,
      datos: { contenido: { cifras: [{ prefijo: null, valor: 20, sufijo: 'años' }] } },
    })
  })

  it('una presentación que el panel no sabe editar va nula y el resto de la sección se valida', () => {
    const noSoportada = {
      ...QUIENES,
      contenido: { ...QUIENES.contenido, presentacion: { soportado: false as const } },
    }
    const formulario = formularioDeSeccion(noSoportada)
    expect(formulario.contenido).toMatchObject({ presentacion: null })
    expect(validarSeccion(seccionParaGuardar(formulario, 'qui2', VERSION))).toMatchObject({
      valido: true,
      datos: { contenido: { tipo: 'quienes-somos', presentacion: null } },
    })
  })

  it('solo hay cambios si lo que se guardaría es distinto (los espacios a los lados no cuentan)', () => {
    const original = formularioDeSeccion(CONTACTO)
    const conEspacios = {
      ...original,
      encabezado: { ...original.encabezado, titulo: ' Contáctanos ' },
    }
    expect(hayCambiosEnLaSeccion(original, conEspacios)).toBe(false)
    const otroTitulo = { ...original, encabezado: { ...original.encabezado, titulo: 'Escríbenos' } }
    expect(hayCambiosEnLaSeccion(original, otroTitulo)).toBe(true)
  })
})

describe('erroresDePayloadDeLaSeccion', () => {
  it('lleva cada ruta del bloque a su campo, también dentro de las listas', () => {
    expect(
      erroresDePayloadDeLaSeccion([
        'titulo',
        'cifras.1.valor',
        'formulario.opcionesDeServicio.0.texto',
        'canales.fotoDelMapa',
      ]),
    ).toEqual({
      titulo: 'Revisa este dato: no se pudo guardar así.',
      cifra: { 1: { valor: 'Revisa este dato: no se pudo guardar así.' } },
      opcion: { 0: 'Revisa este dato: no se pudo guardar así.' },
      fotoDelMapa: 'Esa imagen ya no está en «Imágenes». Elige otra.',
    })
  })

  it('una ruta que no es de este formulario no tiene dónde mostrarse', () => {
    expect(erroresDePayloadDeLaSeccion(['secciones.0.portadas.0.imagen', 'cifras.x.valor'])).toBe(
      null,
    )
  })
})
