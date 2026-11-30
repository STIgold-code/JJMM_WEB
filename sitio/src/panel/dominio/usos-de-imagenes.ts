import type { UsoDeImagen } from '@/compartido/dominio/usos-de-medios'

import { normalizarParaBuscar } from './busqueda'
import type { FiltroDeImagenes } from './imagenes'

// Dónde se usa una imagen (`compartido/dominio/usos-de-medios.ts`, que comparte con el hook de
// la colección `medios`); aquí, lo que la biblioteca del panel hace con esos usos.
export type { UsoDeImagen }

export function usosPorImagen(usos: readonly UsoDeImagen[]): Map<number, UsoDeImagen[]> {
  const porImagen = new Map<number, UsoDeImagen[]>()
  for (const uso of usos) {
    const actuales = porImagen.get(uso.medio) ?? []
    const repetido = actuales.some((otro) => otro.lugar === uso.lugar && otro.texto === uso.texto)
    if (!repetido) porImagen.set(uso.medio, [...actuales, uso])
  }
  return porImagen
}

const sinRepetir = (ids: number[]): number[] => [...new Set(ids)]

export type IdsDelFiltro = { incluir: number[] } | { excluir: number[] } | null

// Ids que deja ver un filtro: «todas» no filtra; un lugar incluye las imágenes usadas ahí; «sin
// usar» excluye toda imagen con algún uso.
export function idsDelFiltro(filtro: FiltroDeImagenes, usos: readonly UsoDeImagen[]): IdsDelFiltro {
  if (filtro === 'todas') return null
  if (filtro === 'sin-usar') return { excluir: sinRepetir(usos.map((uso) => uso.medio)) }
  return { incluir: sinRepetir(usos.filter((uso) => uso.lugar === filtro).map((uso) => uso.medio)) }
}

// El buscador encuentra también por el uso («Buscar por nombre o uso» de la maqueta).
export function idsQueCoincidenPorUso(usos: readonly UsoDeImagen[], busqueda: string): number[] {
  const buscado = normalizarParaBuscar(busqueda)
  if (!buscado) return []
  const coinciden = usos.filter((uso) => normalizarParaBuscar(uso.texto).includes(buscado))
  return sinRepetir(coinciden.map((uso) => uso.medio))
}

export function textoDeUsos(usos: readonly UsoDeImagen[] | undefined): string {
  if (!usos || usos.length === 0) return 'Sin usar en el sitio'
  return usos.map((uso) => uso.texto).join(' · ')
}

// Los logotipos se muestran enteros sobre blanco (la maqueta los distingue de las fotos).
export function esLogotipo(usos: readonly UsoDeImagen[], mime: string | null): boolean {
  if (mime === 'image/png') return true
  return usos.some((uso) => uso.lugar === 'clientes' || uso.lugar === 'marca')
}
