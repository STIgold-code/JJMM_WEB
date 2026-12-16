import { CatalogoInvalidoError, esClaveDeNivel, type Nivel, type Producto } from './catalogo'

// Lectura de los archivos del catálogo (`clave⇥nombre`, una fila por línea, UTF-8). Una línea
// que no cumple detiene la carga con su número: un catálogo a medias daría códigos equivocados.

const CODIGO_DE_PRODUCTO = /^\d{8}$/

interface Fila {
  clave: string
  nombre: string
  linea: number
}

function filasDe(texto: string, archivo: string): Fila[] {
  const lineas = texto.split('\n').map((linea) => linea.replace(/\r$/, ''))
  if (lineas.at(-1) === '') lineas.pop()
  return lineas.map((contenido, posicion) => {
    const linea = posicion + 1
    const corte = contenido.indexOf('\t')
    if (corte === -1)
      throw new CatalogoInvalidoError(
        `Línea ${linea} de ${archivo}: falta el tabulador entre la clave y el nombre.`,
      )
    const nombre = contenido
      .slice(corte + 1)
      .trim()
      .normalize('NFC')
    if (!nombre) throw new CatalogoInvalidoError(`Línea ${linea} de ${archivo}: falta el nombre.`)
    return { clave: contenido.slice(0, corte).trim(), nombre, linea }
  })
}

export function leerNiveles(texto: string): Nivel[] {
  return filasDe(texto, 'niveles').map(({ clave, nombre, linea }) => {
    if (!esClaveDeNivel(clave))
      throw new CatalogoInvalidoError(
        `Línea ${linea} de niveles: «${clave}» no es una clave de nivel.`,
      )
    return { clave, nombre }
  })
}

export function leerProductos(texto: string): Producto[] {
  return filasDe(texto, 'productos').map(({ clave, nombre, linea }) => {
    if (!CODIGO_DE_PRODUCTO.test(clave))
      throw new CatalogoInvalidoError(
        `Línea ${linea} de productos: «${clave}» no es un código de 8 dígitos.`,
      )
    return { codigo: clave, nombre }
  })
}
