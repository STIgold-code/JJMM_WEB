// Cuándo una página cuenta como «desplazada». Con dos umbrales (histéresis): se activa al pasar
// `entrada` y no se desactiva hasta bajar a `salida`. Hace falta cuando activarse cambia el alto
// del documento, como la cabecera que se compacta: con un solo umbral, en una página que apenas
// lo supera el desplazamiento cae al activarse, vuelve a subir al desactivarse y no termina nunca.
// `salida` debe quedar por debajo de `entrada` en más de lo que el cambio acorta el documento.
export interface UmbralDeDesplazamiento {
  readonly entrada: number
  readonly salida: number
}

export function estaDesplazada(
  activa: boolean,
  desplazamiento: number,
  { entrada, salida }: UmbralDeDesplazamiento,
): boolean {
  return desplazamiento > (activa ? salida : entrada)
}
