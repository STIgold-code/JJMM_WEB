import { textoDemasiadoLargo } from './lectura-de-formularios'

// Reglas de los textos de los formularios del panel que llegan ya recortados (`leerTexto`): un
// obligatorio no puede quedar vacío y ninguno pasa de su tope.
export function errorObligatorio(texto: string, vacio: string, maximo: number): string | null {
  if (texto === '') return vacio
  return texto.length > maximo ? textoDemasiadoLargo(maximo) : null
}

export const errorOpcional = (texto: string, maximo: number): string | null =>
  texto.length > maximo ? textoDemasiadoLargo(maximo) : null
