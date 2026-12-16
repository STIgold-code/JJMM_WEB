import { type HijoDelNivel, type PasoDeRuta, vistaDelNivel } from '../dominio/explorador'
import { type FilaDeProducto, filaDeProducto } from '../dominio/fila-de-producto'
import { type SiguientePagina, siguientePagina } from '../dominio/paginado'
import type { RepositorioCatalogo } from './repositorio-catalogo'

interface BaseDelExplorador {
  clave: string
  titulo: string
  conteo: string
  ruta: readonly PasoDeRuta[]
}

export type VistaDelExplorador =
  | (BaseDelExplorador & { tipo: 'niveles'; hijos: readonly HijoDelNivel[] })
  | (BaseDelExplorador & {
      tipo: 'productos'
      codigoDeClase: string
      filas: readonly FilaDeProducto[]
      siguiente: SiguientePagina | null
    })

// Explorador (S4): un nivel del catálogo (`''` es la raíz) o `null` si la clave no existe. En
// una clase, sus productos de 25 en 25.
export function crearExplorarCatalogo(repositorio: RepositorioCatalogo) {
  return async (clave: string, cantidad: number): Promise<VistaDelExplorador | null> => {
    const catalogo = await repositorio.obtener()
    const vista = vistaDelNivel(catalogo, clave)
    if (!vista || vista.tipo === 'niveles') return vista
    const { indices, ...resto } = vista
    const visibles = indices.slice(0, cantidad)
    return {
      ...resto,
      filas: visibles.map((indice) => filaDeProducto(catalogo, indice, [])),
      siguiente: siguientePagina(visibles.length, indices.length),
    }
  }
}
