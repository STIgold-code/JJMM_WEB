// Cuántas publicaciones usan cada categoría y etiqueta. Con borradores, una publicación puede
// apuntar a una en lo público (fila principal) y a otra en su último borrador: las dos cuentan,
// y cada publicación una sola vez.
export interface ReferenciasDeUnaVersion {
  publicacion: number
  categoria: number | null
  etiquetas: readonly number[]
}

export interface UsosDeTaxonomias {
  categorias: ReadonlyMap<number, number>
  etiquetas: ReadonlyMap<number, number>
}

function contar(pares: readonly [number, number][]): Map<number, number> {
  const porTaxonomia = new Map<number, Set<number>>()
  for (const [taxonomia, publicacion] of pares) {
    const publicaciones = porTaxonomia.get(taxonomia) ?? new Set<number>()
    publicaciones.add(publicacion)
    porTaxonomia.set(taxonomia, publicaciones)
  }
  return new Map([...porTaxonomia].map(([id, publicaciones]) => [id, publicaciones.size]))
}

export function usosDeTaxonomias(versiones: readonly ReferenciasDeUnaVersion[]): UsosDeTaxonomias {
  const categorias = versiones.flatMap(({ publicacion, categoria }): [number, number][] =>
    categoria === null ? [] : [[categoria, publicacion]],
  )
  const etiquetas = versiones.flatMap(({ publicacion, etiquetas: ids }) =>
    ids.map((id): [number, number] => [id, publicacion]),
  )
  return { categorias: contar(categorias), etiquetas: contar(etiquetas) }
}
