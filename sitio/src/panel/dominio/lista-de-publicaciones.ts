import { normalizarParaBuscar } from './busqueda'
import { type EstadoDePublicacion, estaPublicada } from './estado-de-publicacion'
import { paginacion, type Paginacion } from './lista-de-mensajes'
import {
  type ConsultaDePublicaciones,
  type FiltroDePublicacionesConConteo,
  filtrosDePublicaciones,
  PUBLICACIONES_POR_PAGINA,
} from './publicaciones'

// Una fila del listado: la última versión (lo que edita el equipo) con el estado público.
export interface PublicacionDeLaLista {
  id: number
  titulo: string
  categoria: string | null
  estado: EstadoDePublicacion
  // ISO; el listado la muestra solo si la publicación está en el blog.
  fecha: string | null
  imagen: number | null
}

export interface PaginaDePublicaciones {
  filtros: FiltroDePublicacionesConConteo[]
  publicaciones: PublicacionDeLaLista[]
  paginacion: Paginacion
}

const coincide = (publicacion: PublicacionDeLaLista, buscado: string): boolean =>
  !buscado ||
  normalizarParaBuscar(`${publicacion.titulo} ${publicacion.categoria ?? ''}`).includes(buscado)

// Las más recientes primero, como el blog (el id desempata para que el orden sea estable).
const masRecientePrimero = (a: PublicacionDeLaLista, b: PublicacionDeLaLista): number =>
  (b.fecha ?? '').localeCompare(a.fecha ?? '') || b.id - a.id

const delFiltro = (filtro: ConsultaDePublicaciones['filtro']) => (p: PublicacionDeLaLista) =>
  filtro === 'todas' || (filtro === 'publicada') === estaPublicada(p.estado)

// Filtros con conteo (sobre lo que coincide con la búsqueda), orden y la página pedida.
export function paginaDePublicaciones(
  todas: readonly PublicacionDeLaLista[],
  consulta: ConsultaDePublicaciones,
): PaginaDePublicaciones {
  const buscado = normalizarParaBuscar(consulta.busqueda)
  const encontradas = todas.filter((p) => coincide(p, buscado))
  const publicadas = encontradas.filter((p) => estaPublicada(p.estado)).length
  const filtros = filtrosDePublicaciones({
    publicadas,
    borradores: encontradas.length - publicadas,
  })
  const visibles = encontradas.filter(delFiltro(consulta.filtro)).sort(masRecientePrimero)
  const pagina = paginacion(visibles.length, consulta.pagina, PUBLICACIONES_POR_PAGINA)
  const desde = (pagina.pagina - 1) * PUBLICACIONES_POR_PAGINA
  return {
    filtros,
    publicaciones: visibles.slice(desde, desde + PUBLICACIONES_POR_PAGINA),
    paginacion: pagina,
  }
}
