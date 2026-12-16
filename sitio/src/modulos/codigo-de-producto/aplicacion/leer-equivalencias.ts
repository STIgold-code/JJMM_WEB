import { type Equivalencia, mapaDeEquivalencias } from '../dominio/equivalencia'

export interface RepositorioDeEquivalencias {
  // Todas las equivalencias que mantiene el equipo desde el panel.
  listar(): Promise<readonly Equivalencia[]>
}

// Las equivalencias como las usa el buscador: clave de la palabra → término del catálogo. El
// mapa se arma después de leer: la caché de datos guarda la lista (un `Map` no es JSON).
export function crearLeerEquivalencias(repositorio: RepositorioDeEquivalencias) {
  return async (): Promise<ReadonlyMap<string, string>> =>
    mapaDeEquivalencias(await repositorio.listar())
}
