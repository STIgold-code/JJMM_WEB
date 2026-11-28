import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ERROR_TEXTO_NO_SOPORTADO } from '../dominio/seccion-del-inicio'
import {
  conSesion,
  dobles,
  EDITOR,
  nadaSeEscribio,
  reiniciarDobles,
} from './prueba/dobles-de-payload'
import { CARRUSEL } from './prueba/pagina-de-inicio'
import {
  FORMULARIO_DE_QUIENES,
  NUEVA_VERSION,
  PAGINA,
  PLANES,
  QUIENES,
} from './prueba/secciones-del-inicio'

// La presentación de «Quiénes somos» guardada con algo que el panel no sabe escribir, con la
// guardia y el adaptador reales: nunca se reescribe, pero el resto de la sección sí se guarda.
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

// Cursiva, estado de nodo (`$`) y una lista: nada de eso cabe en párrafos con negritas.
const NO_SOPORTADA = {
  root: {
    type: 'root',
    children: [
      { type: 'paragraph', children: [{ type: 'text', text: 'Hola', format: 2, $: { m: 1 } }] },
      { type: 'list', listType: 'bullet', children: [] },
    ],
  },
}

beforeEach(() => {
  const secciones = [CARRUSEL, { ...QUIENES, presentacion: NO_SOPORTADA }, PLANES]
  reiniciarDobles({}, { 'pagina-de-inicio': { ...PAGINA, secciones } })
  dobles.updateGlobal.mockResolvedValue({ ...PAGINA, updatedAt: NUEVA_VERSION })
  conSesion(EDITOR)
})

describe('presentación guardada que el panel no sabe escribir', () => {
  it('sin presentación en el formulario se guarda el título y la presentación queda idéntica', async () => {
    const formulario = { ...FORMULARIO_DE_QUIENES, titulo: 'Nosotros', presentacion: null }
    expect((await guardarLaSeccion(formulario)).estado).toBe('guardado')
    const quienes = dobles.updateGlobal.mock.calls[0]?.[0].data.secciones[1]
    expect(quienes.titulo).toBe('Nosotros')
    expect(quienes.cifras).toEqual([
      { prefijo: null, valor: 20, sufijo: 'años', descripcion: 'de experiencia' },
    ])
    expect(quienes.presentacion).toBe(NO_SOPORTADA)
    expect(JSON.stringify(quienes.presentacion)).toBe(JSON.stringify(NO_SOPORTADA))
  })

  it('con párrafos en el formulario se rechaza sin escribir (no se pisa)', async () => {
    expect(await guardarLaSeccion(FORMULARIO_DE_QUIENES)).toEqual({
      estado: 'error',
      error: ERROR_TEXTO_NO_SOPORTADO,
    })
    nadaSeEscribio()
  })
})
