// Cifras con el formato del público peruano (`es-PE`).
const NUMERO = new Intl.NumberFormat('es-PE')

export const formatearNumero = (numero: number): string => NUMERO.format(numero)

export const plural = (cantidad: number, uno: string, varios: string): string =>
  `${formatearNumero(cantidad)} ${cantidad === 1 ? uno : varios}`
