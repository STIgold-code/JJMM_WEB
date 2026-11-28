// Versión de una global (`updatedAt`) que el formulario cargó y devuelve al guardar. Payload
// reemplaza la global entera, así que guardar un formulario viejo pisaría el cambio de otra
// persona: si la versión guardada ya no es la del formulario, no se escribe y se pide recargar.
const PATRON_ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/

export function leerMarcaDeTiempo(valor: unknown): string | null {
  return typeof valor === 'string' && PATRON_ISO.test(valor) ? valor : null
}

// `null`: la global nunca se guardó. `undefined`: no es una versión (dato hostil).
export function leerVersionDeGlobal(valor: unknown): string | null | undefined {
  if (valor === null) return null
  return leerMarcaDeTiempo(valor) ?? undefined
}

export function estaDesactualizada(guardada: string | null, delFormulario: string | null): boolean {
  return guardada !== delFormulario
}
