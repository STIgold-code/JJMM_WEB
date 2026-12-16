import { anatomiaDelCodigo, type ParteDelCodigo } from '../dominio/anatomia'
import type { Catalogo } from '../dominio/catalogo'
import { formatearNumero, plural } from '../dominio/formato'
import type { RepositorioCatalogo } from './repositorio-catalogo'

// Código de ejemplo de «Cómo se lee el código» (S7): 50202306, Refrescos.
export const CODIGO_DE_EJEMPLO = '50202306'

export interface DescripcionDelCatalogo {
  // Línea de fuente con las cifras del catálogo.
  fuente: string
  ejemplo: readonly ParteDelCodigo[]
}

function cuantosNiveles(catalogo: Catalogo, largo: number): number {
  let cuantos = 0
  for (const clave of catalogo.niveles.keys()) if (clave.length === largo) cuantos++
  return cuantos
}

function lineaDeFuente(catalogo: Catalogo): string {
  const productos = formatearNumero(catalogo.productos.length)
  const clases = plural(cuantosNiveles(catalogo, 6), 'clase', 'clases')
  const familias = plural(cuantosNiveles(catalogo, 4), 'familia', 'familias')
  const segmentos = plural(cuantosNiveles(catalogo, 2), 'segmento', 'segmentos')
  return (
    'Fuente: catálogo UNSPSC versión 14, el estándar que SUNAT usa como código de producto ' +
    `(Catálogo N.° 25). ${productos} productos en ${clases}, ${familias} y ${segmentos}.`
  )
}

export function crearDescribirCatalogo(repositorio: RepositorioCatalogo) {
  return async (): Promise<DescripcionDelCatalogo> => {
    const catalogo = await repositorio.obtener()
    const indice = catalogo.indicePorCodigo.get(CODIGO_DE_EJEMPLO)
    const producto = indice === undefined ? undefined : catalogo.productos[indice]
    return {
      fuente: lineaDeFuente(catalogo),
      ejemplo: producto ? anatomiaDelCodigo(catalogo, producto) : [],
    }
  }
}
