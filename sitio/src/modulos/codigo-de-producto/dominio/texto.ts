const MARCAS_DIACRITICAS = /[\u0300-\u036f]/g
const ESPACIOS = /\s+/g

/**
 * Forma en que se comparan los textos del buscador: sin acentos, en minúsculas y con
 * espacios simples. La usan la búsqueda y las equivalencias, así «Teléfonos  Móviles»
 * y «telefonos moviles» son lo mismo en los dos lados.
 */
export function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(MARCAS_DIACRITICAS, '')
    .toLowerCase()
    .replace(ESPACIOS, ' ')
    .trim()
}
