import type { RepositorioDeLecturaDeSeccion } from '../aplicacion/consultar-seccion-del-inicio'
import { contextoDeSeccion } from './contexto-de-seccion-payload'
import {
  anclaDe,
  aSeccionParaEditar,
  enlacesASecciones,
} from './lectura-de-bloques-de-seccion-payload'
import type { SesionDelPanel } from './sesion-del-panel'

// Adaptador de Payload de la lectura de una sección del inicio para su editor, con la Local API,
// `overrideAccess: false` y el usuario de la sesión. `depth: 1` trae las imágenes para sus
// miniaturas. El menú del sitio lo lee cualquiera (`navegacion`, lectura pública): así también un
// editor ve qué ítems llevan a la sección.
export function crearLecturaDeSeccionDelInicio(
  sesion: SesionDelPanel,
): RepositorioDeLecturaDeSeccion {
  const { payload, usuario } = sesion
  const permisos = { overrideAccess: false, user: usuario } as const
  return {
    leerSeccion: async (id) => {
      const [pagina, navegacion] = await Promise.all([
        payload.findGlobal({ slug: 'pagina-de-inicio', depth: 1, ...permisos }),
        payload.findGlobal({ slug: 'navegacion', depth: 0, ...permisos }),
      ])
      const secciones = pagina.secciones ?? []
      const bloque = secciones.find((s) => s.id === id)
      const seccion =
        bloque && pagina.updatedAt ? aSeccionParaEditar(bloque, pagina.updatedAt) : null
      if (!seccion) return null
      return {
        seccion,
        otrasAnclas: secciones
          .filter((s) => s.id !== id)
          .map(anclaDe)
          .filter(Boolean),
        enlaces: enlacesASecciones(navegacion.items ?? [], secciones),
        contexto: await contextoDeSeccion(sesion, seccion.contenido.tipo),
      }
    },
  }
}
