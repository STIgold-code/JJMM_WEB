import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ERROR_DESACTUALIZADA } from '../dominio/pagina-de-inicio'
import { ERROR_ANCLA_REPETIDA } from '../dominio/seccion-del-inicio'
import {
  conSesion,
  dobles,
  EDITOR,
  nadaSeEscribio,
  reiniciarDobles,
} from './prueba/dobles-de-payload'
import { CARRUSEL, DESCONOCIDA } from './prueba/pagina-de-inicio'
import {
  CONTACTO,
  FORMULARIO_DE_CONTACTO,
  FORMULARIO_DE_PLANES,
  FORMULARIO_DE_QUIENES,
  NUEVA_VERSION,
  PAGINA,
  PLANES,
  QUIENES,
} from './prueba/secciones-del-inicio'

// Guardar una sección del inicio con la guardia y el adaptador reales (solo Next y la Local API
// son dobles). La global se escribe entera: los demás bloques y los campos que el panel no
// conoce deben volver idénticos.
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

const { guardarLaSeccion } = await import('./secciones-del-inicio')

const escrito = () => dobles.updateGlobal.mock.calls[0]?.[0]
const conPagina = (pagina: object) => {
  reiniciarDobles({ medios: [{ id: 8, mimeType: 'image/webp' }] }, { 'pagina-de-inicio': pagina })
  dobles.updateGlobal.mockResolvedValue({ ...PAGINA, updatedAt: NUEVA_VERSION })
  conSesion(EDITOR)
}

beforeEach(() => conPagina(PAGINA))

describe('guardarLaSeccion sin sesión (S4.3)', () => {
  it.each([null, { id: 9, rol: 'otro' }])(
    'con %o lleva al ingreso y no lee ni escribe',
    async (u) => {
      conSesion(u)
      await expect(guardarLaSeccion(FORMULARIO_DE_PLANES)).rejects.toThrow(
        'REDIRECCION /admin/ingreso',
      )
      expect(dobles.findGlobal).not.toHaveBeenCalled()
      nadaSeEscribio()
    },
  )
})

describe('guardarLaSeccion', () => {
  it('cambia solo los campos de su bloque: el resto del bloque y las demás secciones quedan igual', async () => {
    const estado = await guardarLaSeccion({ ...FORMULARIO_DE_PLANES, rol: 'administrador' })
    expect(estado).toMatchObject({ estado: 'guardado', actualizadoEn: NUEVA_VERSION })
    expect(escrito()).toMatchObject({
      slug: 'pagina-de-inicio',
      overrideAccess: false,
      user: EDITOR,
    })
    expect(Object.keys(escrito().data)).toEqual(['secciones'])
    const [carrusel, quienes, planes, contacto, desconocida] = escrito().data.secciones
    expect([carrusel, quienes, contacto, desconocida]).toEqual([
      CARRUSEL,
      QUIENES,
      CONTACTO,
      DESCONOCIDA,
    ])
    expect(planes).toEqual({
      ...PLANES,
      titulo: 'Planes para tu empresa',
      bajada: null,
      encabezadoDeCaracteristicas: 'Incluye',
      textoDelBoton: 'Consultar',
      notaAlPie: null,
    })
    expect(dobles.revalidatePath).toHaveBeenCalledWith('/admin', 'layout')
  })

  it('«Quiénes somos» escribe las cifras y la presentación en Lexical, sin tocar lo demás', async () => {
    expect((await guardarLaSeccion(FORMULARIO_DE_QUIENES)).estado).toBe('guardado')
    const quienes = escrito().data.secciones[1]
    expect(quienes).toMatchObject({ id: 'qui2', blockName: 'Nosotros', extra: { conservar: true } })
    expect(quienes.cifras).toEqual([
      { prefijo: null, valor: 20, sufijo: 'años', descripcion: 'de experiencia' },
    ])
    const textos = quienes.presentacion.root.children[0].children
    expect(textos.map((t: { text: string; format: number }) => [t.text, t.format])).toEqual([
      ['Somos el ', 0],
      ['Estudio Contable JJMM S.A.C.', 1],
      [', en Lima.', 0],
    ])
    expect(quienes.presentacion.root).toMatchObject({ type: 'root', direction: 'ltr' })
  })

  it('«Contáctanos» conserva lo que el grupo ya tenía y escribe las opciones nuevas', async () => {
    expect((await guardarLaSeccion(FORMULARIO_DE_CONTACTO)).estado).toBe('guardado')
    const contacto = escrito().data.secciones[3]
    expect(contacto.formulario).toEqual({
      titulo: 'Escríbenos hoy',
      texto: null,
      textoDelBoton: 'Enviar',
      opcionesDeServicio: [{ texto: 'Asesoría legal' }, { texto: 'Otro servicio' }],
      extraDelGrupo: 'sí',
    })
    expect(contacto.canales).toEqual({ comoLlegar: null, botonDelMapa: 'Ver mapa', fotoDelMapa: 8 })
  })

  it('un formulario desactualizado no se guarda y pide recargar', async () => {
    conPagina({ ...PAGINA, updatedAt: NUEVA_VERSION })
    expect(await guardarLaSeccion(FORMULARIO_DE_PLANES)).toEqual({
      estado: 'invalido',
      errores: { general: ERROR_DESACTUALIZADA, desactualizada: true },
    })
    nadaSeEscribio()
  })

  it('un ancla que ya usa otra sección se rechaza en su campo', async () => {
    expect(await guardarLaSeccion({ ...FORMULARIO_DE_PLANES, ancla: 'contacto' })).toEqual({
      estado: 'invalido',
      errores: { ancla: ERROR_ANCLA_REPETIDA },
    })
    nadaSeEscribio()
  })

  it('una foto que no existe no llega a Payload; una sección de otro tipo tampoco se pisa', async () => {
    expect(await guardarLaSeccion({ ...FORMULARIO_DE_CONTACTO, fotoDelMapa: 99 })).toEqual({
      estado: 'invalido',
      errores: { fotoDelMapa: 'Esa imagen ya no está en «Imágenes». Elige otra.' },
    })
    const otroTipo = await guardarLaSeccion({ ...FORMULARIO_DE_PLANES, seccion: 'con4' })
    expect(otroTipo).toMatchObject({ estado: 'invalido', errores: { desactualizada: true } })
    nadaSeEscribio()
  })
})
