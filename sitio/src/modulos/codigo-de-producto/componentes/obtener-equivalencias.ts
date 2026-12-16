import { cache } from 'react'

import { crearLeerEquivalencias } from '../aplicacion/leer-equivalencias'
import { repositorioEquivalenciasPayload } from '../infraestructura/repositorio-equivalencias-payload'

// Raíz de composición de las equivalencias del buscador: caso de uso + adaptador de Payload.
// Devuelve clave de la palabra (`normalizarTexto`) → término del catálogo.
export const obtenerEquivalencias: () => Promise<ReadonlyMap<string, string>> = cache(
  crearLeerEquivalencias(repositorioEquivalenciasPayload),
)
