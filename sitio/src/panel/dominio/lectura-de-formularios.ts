// Piezas comunes de las validaciones de formularios del panel: cómo se lee un texto que llega del
// navegador, el tope de los textos cortos y cómo se arma el resultado con solo los errores.

// Tope de los textos cortos (título, nombre…); ninguno real se le acerca.
export const LARGO_MAXIMO_CORTO = 200

export const textoDemasiadoLargo = (maximo: number): string =>
  `Es demasiado largo: usa hasta ${maximo} caracteres.`

// Deja solo los campos que tienen error.
export function soloConError<C extends string>(
  errores: Readonly<Record<C, string | null>>,
): Partial<Record<C, string>> {
  const resultado: Partial<Record<C, string>> = {}
  for (const campo of Object.keys(errores) as C[]) {
    const error = errores[campo]
    if (error !== null) resultado[campo] = error
  }
  return resultado
}

// Texto de un campo que llega del navegador: sin espacios a los lados y con saltos de línea
// `\n`, o `null` si no es texto.
export const leerTexto = (valor: unknown): string | null =>
  typeof valor === 'string' ? valor.replace(/\r\n?/g, '\n').trim() : null
