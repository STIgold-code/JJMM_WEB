import { etiquetaDeColeccion } from '@/compartido/dominio/etiquetas-de-cache'
import { obtenerPayload } from '@/compartido/infraestructura/instancia-payload'
import { leerEnCache } from '@/compartido/infraestructura/lectura-en-cache'

import type { RepositorioDeEquivalencias } from '../aplicacion/leer-equivalencias'
import type { Equivalencia } from '../dominio/equivalencia'

const COLECCION = 'equivalencias-de-producto'

// Tope holgado: el equipo las agrega de a una desde el panel.
const MAXIMO_DE_EQUIVALENCIAS = 2000

// Solo lo público (`overrideAccess: false`, sin usuario) y solo los campos que usa el buscador.
export const repositorioEquivalenciasPayload: RepositorioDeEquivalencias = {
  listar: leerEnCache(
    `${COLECCION}.listar`,
    [etiquetaDeColeccion(COLECCION)],
    async (): Promise<Equivalencia[]> => {
      const payload = await obtenerPayload()
      const { docs } = await payload.find({
        collection: COLECCION,
        select: { palabra: true, termino: true },
        sort: 'palabra',
        depth: 0,
        limit: MAXIMO_DE_EQUIVALENCIAS,
        pagination: false,
        overrideAccess: false,
      })
      return docs.map(({ palabra, termino }) => ({ palabra, termino }))
    },
  ),
}
