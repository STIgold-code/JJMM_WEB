import { describe, expect, it } from 'vitest'

import {
  CONTENIDO_COMPLETO,
  parrafo,
  raiz,
  texto,
} from '@/modulos/blog/dominio/prueba/contenido-de-ejemplo'
import {
  obtenerEdicionDePublicacion,
  obtenerNuevaPublicacion,
  type PublicacionGuardada,
  type RepositorioDeEdicionDePublicaciones,
} from './consultar-publicacion'

const IMAGEN = (id: number) => ({
  id,
  url: `/api/medios/file/${id}.png`,
  alt: `Imagen ${id}`,
  nombre: `${id}.png`,
  ancho: 10,
  alto: 10,
})

const GUARDADA: PublicacionGuardada = {
  id: 5,
  titulo: 'Cierre del mes',
  slug: 'cierre-del-mes',
  extracto: 'Resumen',
  imagen: 4,
  categoria: 1,
  etiquetas: [2],
  fechaDePublicacion: '2026-11-18T14:00:00.000Z',
  seo: { titulo: null, descripcion: null },
  contenido: CONTENIDO_COMPLETO,
  actualizadoEn: '2026-11-27T10:00:00.000Z',
  estadoDeLaVersion: 'draft',
  publica: { estado: 'published', slug: 'cierre' },
}

const repositorio = (
  guardada: PublicacionGuardada | null,
): RepositorioDeEdicionDePublicaciones => ({
  buscar: async () => guardada,
  listarCategorias: async () => [],
  listarEtiquetas: async () => [],
  imagenes: async (ids) => ids.map(IMAGEN),
  nombreDelSitio: async () => 'Estudio',
  tituloDelBlog: async () => 'Novedades',
})

const AHORA = new Date('2026-11-28T15:00:00.000Z')

describe('obtenerEdicionDePublicacion', () => {
  it('arma el formulario de la última versión, con la hora de Lima y el estado público', async () => {
    const datos = await obtenerEdicionDePublicacion(repositorio(GUARDADA), '5', AHORA)
    expect(datos?.publicacion).toEqual({
      id: 5,
      estado: 'publicada-con-cambios',
      actualizadoEn: '2026-11-27T10:00:00.000Z',
      slugPublico: 'cierre',
    })
    expect(datos?.formulario).toMatchObject({
      fecha: '2026-11-18T09:00',
      slugManual: true,
      imagen: IMAGEN(4),
    })
    expect(datos?.contenidoEditable).toBe(true)
    expect(datos?.imagenesDelContenido).toEqual([IMAGEN(7)])
  })

  it('un contenido que el editor no admite va como `null` y se muestra como texto', async () => {
    const raro = raiz(parrafo(texto('Hola')), { type: 'block', fields: {}, version: 2 })
    const datos = await obtenerEdicionDePublicacion(
      repositorio({ ...GUARDADA, contenido: raro }),
      5,
      AHORA,
    )
    expect(datos?.contenidoEditable).toBe(false)
    expect(datos?.formulario.contenido).toBeNull()
    expect(datos?.textoDelContenido).toEqual(['Hola'])
  })

  it('un id que no es id o una publicación que no existe dan `null`', async () => {
    expect(await obtenerEdicionDePublicacion(repositorio(GUARDADA), 'abc', AHORA)).toBeNull()
    expect(await obtenerEdicionDePublicacion(repositorio(null), 5, AHORA)).toBeNull()
  })
})

describe('obtenerNuevaPublicacion', () => {
  it('empieza vacía, como borrador sin guardar y con la fecha de ahora en Lima', async () => {
    const datos = await obtenerNuevaPublicacion(repositorio(null), AHORA)
    expect(datos.publicacion).toBeNull()
    expect(datos.tituloDelBlog).toBe('Novedades')
    expect(datos.formulario).toMatchObject({
      titulo: '',
      fecha: '2026-11-28T10:00',
      categoria: null,
    })
  })
})
