import type { EquivalenciaDeProducto } from '@/payload-types'

import type {
  EscrituraDeEquivalencia,
  RepositorioDeEquivalencias,
} from '../aplicacion/gestionar-equivalencias'
import type { EquivalenciaDelPanel, EquivalenciaValidada } from '../dominio/equivalencias'
import { escribirDocumento } from './errores-de-payload'
import type { SesionDelPanel } from './sesion-del-panel'

const COLECCION = 'equivalencias-de-producto'

// Tope holgado: el equipo las agrega de a una. El listado se filtra en el navegador.
const TOPE = 2000

const aEquivalencia = (doc: EquivalenciaDeProducto): EquivalenciaDelPanel => ({
  id: doc.id,
  palabra: doc.palabra,
  termino: doc.termino,
})

// Solo los dos campos que edita el panel: `palabraNormalizada` la calcula la colección.
const datosDeLaEquivalencia = ({ palabra, termino }: EquivalenciaValidada) => ({
  palabra,
  termino,
})

async function conPalabra(
  operacion: () => Promise<EquivalenciaDeProducto>,
): Promise<EscrituraDeEquivalencia> {
  const escritura = await escribirDocumento(operacion)
  if (escritura.estado !== 'hecho') return escritura
  return { estado: 'hecho', palabra: escritura.documento.palabra }
}

// Adaptador de Payload de las equivalencias: Local API con `overrideAccess: false` y el usuario
// de la sesión. Los hooks de la colección limpian los textos, calculan la forma única e
// invalidan la caché del buscador público.
export function crearRepositorioDeEquivalencias(
  sesion: SesionDelPanel,
): RepositorioDeEquivalencias {
  const { payload, usuario } = sesion
  const permisos = { overrideAccess: false, user: usuario, depth: 0 } as const
  return {
    listar: async () => {
      const { docs } = await payload.find({
        collection: COLECCION,
        sort: 'palabra',
        limit: TOPE,
        pagination: false,
        ...permisos,
      })
      return docs.map(aEquivalencia)
    },
    crear: (datos) =>
      conPalabra(() =>
        payload.create({ collection: COLECCION, data: datosDeLaEquivalencia(datos), ...permisos }),
      ),
    guardar: (id, datos) =>
      conPalabra(() =>
        payload.update({
          collection: COLECCION,
          id,
          data: datosDeLaEquivalencia(datos),
          ...permisos,
        }),
      ),
    eliminar: (id) => conPalabra(() => payload.delete({ collection: COLECCION, id, ...permisos })),
  }
}
