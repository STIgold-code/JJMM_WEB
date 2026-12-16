import { buscarEnCatalogo, type Hallazgo } from './busqueda'
import type { Catalogo } from './catalogo'
import { normalizarTexto } from './texto'

// Palabras de uso diario que el catálogo registra con otro término (S5): «gaseosa» → «refrescos».
// `terminos` tiene como clave la palabra ya pasada por `normalizarTexto` y como valor el término
// del catálogo tal como se muestra.

export interface AvisoDeTermino {
  // `reemplazo`: lo escrito no dio resultados y se muestran los del término.
  // `sugerencia`: lo escrito sí dio resultados y se sugiere el término.
  readonly tipo: 'reemplazo' | 'sugerencia'
  readonly escrito: string
  readonly termino: string
}

export interface BusquedaConTermino extends Hallazgo {
  readonly aviso: AvisoDeTermino | null
}

function terminoDe(consulta: string, terminos: ReadonlyMap<string, string>): string | null {
  const escrito = normalizarTexto(consulta)
  const termino = terminos.get(escrito)
  if (!termino || normalizarTexto(termino) === escrito) return null
  return termino
}

export function buscarConTerminos(
  catalogo: Catalogo,
  consulta: string,
  terminos: ReadonlyMap<string, string>,
): BusquedaConTermino {
  const hallazgo = buscarEnCatalogo(catalogo, consulta)
  const termino = terminoDe(consulta, terminos)
  if (!termino) return { ...hallazgo, aviso: null }
  const escrito = consulta.trim()
  if (hallazgo.indices.length > 0)
    return { ...hallazgo, aviso: { tipo: 'sugerencia', escrito, termino } }
  return {
    ...buscarEnCatalogo(catalogo, termino),
    aviso: { tipo: 'reemplazo', escrito, termino },
  }
}
