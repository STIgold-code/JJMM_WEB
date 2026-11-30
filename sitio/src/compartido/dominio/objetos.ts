// Un objeto simple (no `null` ni un arreglo): lo que llega sin tipar del navegador o del JSON
// guardado (por ejemplo, el estado de Lexical) se revisa con esto antes de leer sus claves.
export const esObjeto = (valor: unknown): valor is Record<string, unknown> =>
  typeof valor === 'object' && valor !== null && !Array.isArray(valor)
