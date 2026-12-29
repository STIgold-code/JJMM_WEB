import { RUTA_DE_PUBLICACIONES } from './publicaciones'
import { RUTA_DE_SEDES } from './sedes'

// «Lo que falta completar»: solo lo que se puede calcular con los datos. Lo que no se puede
// medir con honestidad no aparece. `null` = la cuenta no puede leer esa colección.
export interface AvanceDelSitio {
  sedes: { activas: number; conCelular: number } | null
  publicadas: number | null
  // Si la introducción de `pagina-del-blog` tiene texto (`null`: no se puede leer la global).
  introduccionDelBlog: boolean | null
}

export interface Faltante {
  clave: 'sedes' | 'publicaciones' | 'introduccion-del-blog'
  texto: string
  actual: number
  total: number
  etiqueta: string
  completo: boolean
  href: string
}

export function porcentaje(actual: number, total: number): number {
  if (total <= 0) return 0
  return Math.round(Math.min(actual / total, 1) * 1000) / 10
}

const faltante = (datos: Omit<Faltante, 'completo'>): Faltante => ({
  ...datos,
  completo: datos.actual >= datos.total,
})

function sedes(avance: AvanceDelSitio['sedes']): Faltante[] {
  if (avance === null || avance.activas === 0) return []
  return [
    faltante({
      clave: 'sedes',
      texto: 'Agregar un celular a cada sede activa',
      actual: avance.conCelular,
      total: avance.activas,
      etiqueta: `${avance.conCelular} de ${avance.activas} sedes`,
      href: RUTA_DE_SEDES,
    }),
  ]
}

function publicaciones(publicadas: number | null): Faltante[] {
  if (publicadas === null) return []
  return [
    faltante({
      clave: 'publicaciones',
      texto: 'Publicar la primera entrada del blog',
      actual: Math.min(publicadas, 1),
      total: 1,
      etiqueta: publicadas === 1 ? '1 publicada' : `${publicadas} publicadas`,
      href: RUTA_DE_PUBLICACIONES,
    }),
  ]
}

// Se escribe en «Textos de la página», desde Publicaciones.
function introduccionDelBlog(escrita: boolean | null): Faltante[] {
  if (escrita === null) return []
  return [
    faltante({
      clave: 'introduccion-del-blog',
      texto: 'Escribir la introducción del blog',
      actual: escrita ? 1 : 0,
      total: 1,
      etiqueta: escrita ? 'Escrita' : 'Sin escribir',
      href: RUTA_DE_PUBLICACIONES,
    }),
  ]
}

export function faltantesDelSitio(avance: AvanceDelSitio): Faltante[] {
  return [
    ...sedes(avance.sedes),
    ...publicaciones(avance.publicadas),
    ...introduccionDelBlog(avance.introduccionDelBlog),
  ]
}

export function cantidadPorCompletar(faltantes: readonly Faltante[]): number {
  return faltantes.filter((f) => !f.completo).length
}
