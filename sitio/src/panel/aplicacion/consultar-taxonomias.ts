import type { EtiquetaDelPanel } from '../dominio/taxonomias'
import { usosDeTaxonomias } from '../dominio/usos-de-taxonomias'
import type { RepositorioDeTaxonomias } from './gestionar-taxonomias'

export interface ConUso {
  // Publicaciones que la usan (lo público o su último borrador).
  publicaciones: number
}

// Las categorías tienen la forma de las etiquetas (con color «azul», que no usan).
export interface DatosDeTaxonomias {
  categorias: (EtiquetaDelPanel & ConUso)[]
  etiquetas: (EtiquetaDelPanel & ConUso)[]
}

// La pantalla «Categorías y etiquetas»: las dos listas en orden alfabético, con cuántas
// publicaciones usan cada una.
export async function obtenerTaxonomias(
  repositorio: RepositorioDeTaxonomias,
): Promise<DatosDeTaxonomias> {
  const [categorias, etiquetas, referencias] = await Promise.all([
    repositorio.listar('categoria'),
    repositorio.listar('etiqueta'),
    repositorio.leerReferencias(),
  ])
  const usos = usosDeTaxonomias(referencias)
  return {
    categorias: categorias.map((c) => ({ ...c, publicaciones: usos.categorias.get(c.id) ?? 0 })),
    etiquetas: etiquetas.map((e) => ({ ...e, publicaciones: usos.etiquetas.get(e.id) ?? 0 })),
  }
}
