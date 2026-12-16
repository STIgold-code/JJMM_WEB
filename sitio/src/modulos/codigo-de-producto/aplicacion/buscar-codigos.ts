import { nivelExacto } from '../dominio/busqueda'
import { type AvisoDeTermino, buscarConTerminos } from '../dominio/busqueda-con-termino'
import { type Catalogo, codigoCompleto } from '../dominio/catalogo'
import { type FilaDeProducto, filaDeProducto } from '../dominio/fila-de-producto'
import { formatearNumero, plural } from '../dominio/formato'
import { type SiguientePagina, siguientePagina } from '../dominio/paginado'
import type { RepositorioCatalogo } from './repositorio-catalogo'

export interface NivelOfrecido {
  clave: string
  codigo: string
  nombre: string
}

export interface ResultadoDeBusqueda {
  consulta: string
  total: number
  filas: readonly FilaDeProducto[]
  // «12 códigos · se muestran 12».
  conteo: string
  // Texto de la región `role="status"`.
  estado: string
  aviso: AvisoDeTermino | null
  nivel: NivelOfrecido | null
  siguiente: SiguientePagina | null
}

function nivelOfrecido(catalogo: Catalogo, consulta: string): NivelOfrecido | null {
  const clave = nivelExacto(catalogo, consulta)
  if (!clave) return null
  return { clave, codigo: codigoCompleto(clave), nombre: catalogo.niveles.get(clave) ?? '' }
}

function textoDeEstado(total: number, consulta: string): string {
  if (total === 0) return `Sin resultados para ${consulta}.`
  return `${plural(total, 'resultado', 'resultados')} para ${consulta}.`
}

// Búsqueda del buscador (S2, S5): las filas visibles (la cantidad pedida) con todo lo que
// muestra la página. `terminos` son las equivalencias vigentes.
export function crearBuscarCodigos(repositorio: RepositorioCatalogo) {
  return async (
    consulta: string,
    cantidad: number,
    terminos: ReadonlyMap<string, string>,
  ): Promise<ResultadoDeBusqueda> => {
    const catalogo = await repositorio.obtener()
    const { indices, fichas, aviso } = buscarConTerminos(catalogo, consulta, terminos)
    const visibles = indices.slice(0, cantidad)
    const total = indices.length
    return {
      consulta,
      total,
      filas: visibles.map((indice) => filaDeProducto(catalogo, indice, fichas)),
      conteo: `${plural(total, 'código', 'códigos')} · se muestran ${formatearNumero(visibles.length)}`,
      estado: textoDeEstado(total, consulta),
      aviso,
      nivel: nivelOfrecido(catalogo, consulta),
      siguiente: siguientePagina(visibles.length, total),
    }
  }
}
