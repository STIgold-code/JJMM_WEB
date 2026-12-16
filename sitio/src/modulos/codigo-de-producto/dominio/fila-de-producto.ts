import { anatomiaDelCodigo, codigoDeClase, type ParteDelCodigo } from './anatomia'
import { type Catalogo, claseDe } from './catalogo'
import { resaltarCoincidencias, type Tramo } from './resaltado'

// Lo que muestra cada resultado (S3): código, nombre con la coincidencia resaltada, «Segmento ›
// Clase» y, al abrirlo, la anatomía del código y el código de su clase.
export interface FilaDeProducto {
  readonly codigo: string
  readonly nombre: string
  readonly tramos: readonly Tramo[]
  readonly camino: string
  readonly anatomia: readonly ParteDelCodigo[]
  readonly codigoDeClase: string
}

export function filaDeProducto(
  catalogo: Catalogo,
  indice: number,
  fichas: readonly string[],
): FilaDeProducto {
  const producto = catalogo.productos[indice]
  if (!producto) throw new RangeError(`No hay producto en la posición ${indice}.`)
  const { codigo, nombre } = producto
  const segmento = catalogo.niveles.get(codigo.slice(0, 2)) ?? ''
  const clase = catalogo.niveles.get(claseDe(codigo)) ?? ''
  return {
    codigo,
    nombre,
    tramos: resaltarCoincidencias(nombre, fichas),
    camino: `${segmento} › ${clase}`,
    anatomia: anatomiaDelCodigo(catalogo, producto),
    codigoDeClase: codigoDeClase(codigo),
  }
}
