// Dónde se usa una imagen de `medios`: cada campo de upload que apunta a ella (colecciones,
// globales y bloques) y cada imagen insertada en el contenido de una publicación. Lo usan la
// biblioteca de imágenes del panel y el hook que impide borrar una imagen en uso.
export const LUGARES_DE_USO = ['inicio', 'clientes', 'marca', 'blog'] as const
export type LugarDeUso = (typeof LUGARES_DE_USO)[number]

export interface UsoDeImagen {
  medio: number
  lugar: LugarDeUso
  // Qué ve el equipo: «Portada 1 del carrusel», «Cliente «Cadex»».
  texto: string
}

const esObjeto = (valor: unknown): valor is Record<string, unknown> =>
  typeof valor === 'object' && valor !== null

function idDelNodo(nodo: Record<string, unknown>): number | null {
  if (nodo.type !== 'upload' || nodo.relationTo !== 'medios') return null
  const { value } = nodo
  const id = esObjeto(value) ? value.id : value
  return typeof id === 'number' && Number.isSafeInteger(id) && id > 0 ? id : null
}

// Imágenes insertadas en un texto enriquecido de Lexical (nodos `upload` de `medios`). Esas
// referencias viven en el JSON del contenido, sin llave foránea: hay que recorrerlo.
export function idsEnTextoEnriquecido(contenido: unknown): number[] {
  const ids: number[] = []
  const pendientes: unknown[] = [contenido]
  while (pendientes.length > 0) {
    const nodo = pendientes.pop()
    if (Array.isArray(nodo)) pendientes.push(...nodo)
    else if (esObjeto(nodo)) {
      const id = idDelNodo(nodo)
      if (id !== null) ids.push(id)
      pendientes.push(...Object.values(nodo))
    }
  }
  return [...new Set(ids)].sort((a, b) => a - b)
}

// Borrar una imagen en uso dejaría vacío un campo (a veces obligatorio) y rompería el sitio: la
// base pone esa referencia en nulo sin avisar. Primero hay que reemplazarla donde se usa.
export function errorDeImagenEnUso(usos: readonly UsoDeImagen[]): string {
  const textos = [...new Set(usos.map((uso) => uso.texto))]
  const cuantos = textos.length === 1 ? 'un lugar' : `${textos.length} lugares`
  return `No se puede eliminar: la imagen se usa en ${cuantos} (${textos.join('; ')}). Reemplázala allí primero.`
}
