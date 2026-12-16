import { normalizarTexto } from './texto'

// Catálogo de productos de SUNAT (UNSPSC versión 14). Cada código de 8 dígitos se lee de dos en
// dos: segmento (2), familia (4), clase (6) y producto (8). Los niveles se identifican por su
// clave de 2, 4 o 6 dígitos.

export interface Nivel {
  readonly clave: string
  readonly nombre: string
}

export interface Producto {
  readonly codigo: string
  readonly nombre: string
}

export interface Catalogo {
  // En el orden de sus códigos.
  readonly productos: readonly Producto[]
  // Nombre de cada producto pasado por `normalizarTexto`, en la misma posición.
  readonly nombresComparables: readonly string[]
  readonly indicePorCodigo: ReadonlyMap<string, number>
  // Nombre de cada nivel por su clave.
  readonly niveles: ReadonlyMap<string, string>
  // Claves hijas de cada nivel, en orden. La raíz (clave vacía) tiene los segmentos.
  readonly hijos: ReadonlyMap<string, readonly string[]>
  // Posiciones en `productos` de los productos de cada clase.
  readonly productosPorClase: ReadonlyMap<string, readonly number[]>
}

export class CatalogoInvalidoError extends Error {
  override name = 'CatalogoInvalidoError'
}

export const CLAVE_RAIZ = ''
const CLAVE_DE_NIVEL = /^(\d{2}){1,3}$/
const LARGO_DE_CLASE = 6

export const esClaveDeNivel = (texto: string): boolean => CLAVE_DE_NIVEL.test(texto)
export const padreDe = (clave: string): string => clave.slice(0, -2)
export const claseDe = (codigo: string): string => codigo.slice(0, LARGO_DE_CLASE)
export const codigoCompleto = (clave: string): string => clave.padEnd(8, '0')

const porTexto = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0)

function agregar<V>(mapa: Map<string, V[]>, clave: string, valor: V): void {
  const lista = mapa.get(clave)
  if (lista) lista.push(valor)
  else mapa.set(clave, [valor])
}

// En orden de clave, el nivel superior siempre llega antes que sus hijos.
function armarNiveles(niveles: readonly Nivel[]) {
  const nombres = new Map<string, string>()
  const hijos = new Map<string, string[]>()
  for (const { clave, nombre } of [...niveles].sort((a, b) => porTexto(a.clave, b.clave))) {
    if (nombres.has(clave)) throw new CatalogoInvalidoError(`El nivel ${clave} está repetido.`)
    const padre = padreDe(clave)
    if (padre && !nombres.has(padre))
      throw new CatalogoInvalidoError(`El nivel ${clave} no tiene su nivel superior ${padre}.`)
    nombres.set(clave, nombre)
    agregar(hijos, padre, clave)
  }
  return { nombres, hijos }
}

function armarProductos(productos: readonly Producto[], nombres: ReadonlyMap<string, string>) {
  const ordenados = [...productos].sort((a, b) => porTexto(a.codigo, b.codigo))
  const indicePorCodigo = new Map<string, number>()
  const productosPorClase = new Map<string, number[]>()
  ordenados.forEach(({ codigo }, indice) => {
    if (indicePorCodigo.has(codigo))
      throw new CatalogoInvalidoError(`El producto ${codigo} está repetido.`)
    const clase = claseDe(codigo)
    if (!nombres.has(clase))
      throw new CatalogoInvalidoError(`El producto ${codigo} no tiene su clase ${clase}.`)
    indicePorCodigo.set(codigo, indice)
    agregar(productosPorClase, clase, indice)
  })
  return { ordenados, indicePorCodigo, productosPorClase }
}

export function armarCatalogo(niveles: readonly Nivel[], productos: readonly Producto[]): Catalogo {
  const { nombres, hijos } = armarNiveles(niveles)
  const { ordenados, indicePorCodigo, productosPorClase } = armarProductos(productos, nombres)
  return {
    productos: ordenados,
    nombresComparables: ordenados.map(({ nombre }) => normalizarTexto(nombre)),
    indicePorCodigo,
    niveles: nombres,
    hijos,
    productosPorClase,
  }
}
