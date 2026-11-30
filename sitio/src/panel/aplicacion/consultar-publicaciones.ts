import { estadoDePublicacion } from '../dominio/estado-de-publicacion'
import {
  type PaginaDePublicaciones,
  paginaDePublicaciones,
} from '../dominio/lista-de-publicaciones'
import type { ConsultaDePublicaciones } from '../dominio/publicaciones'
import type { ImagenElegida } from '../dominio/selector-de-imagen'

type Estado = 'draft' | 'published' | null

// La última versión de una publicación (con borradores, lo que el equipo edita).
export interface UltimaVersion {
  id: number
  titulo: string
  categoria: number | null
  imagen: number | null
  fechaDePublicacion: string | null
  estado: Estado
}

// Lecturas del listado, con los permisos de quien entra. El blog tiene pocas publicaciones: se
// leen todas (con tope) y el filtro por estado público, la búsqueda y la página se aplican en el
// servidor, porque el estado público vive en la fila principal y el título en la última versión.
export interface RepositorioDeLecturaDePublicaciones {
  listarUltimasVersiones(): Promise<UltimaVersion[]>
  // `_status` de la fila principal de cada publicación (lo que ve el público).
  listarEstadosPublicos(): Promise<{ id: number; estado: Estado }[]>
  nombresDeCategorias(): Promise<Map<number, string>>
  miniaturas(ids: readonly number[]): Promise<ImagenElegida[]>
}

export interface FilaDePublicaciones {
  id: number
  titulo: string
  categoria: string | null
  estado: PaginaDePublicaciones['publicaciones'][number]['estado']
  fecha: string | null
  imagen: ImagenElegida | null
  // Tiene imagen principal, aunque su archivo ya no esté (miniatura vacía con el texto «sin imagen»).
  conImagen: boolean
}

export interface DatosDePublicaciones extends Omit<PaginaDePublicaciones, 'publicaciones'> {
  // `false`: el blog no tiene publicaciones (estado vacío propio, distinto de «sin resultados»).
  hayPublicaciones: boolean
  filas: FilaDePublicaciones[]
}

export async function obtenerPublicaciones(
  repositorio: RepositorioDeLecturaDePublicaciones,
  consulta: ConsultaDePublicaciones,
): Promise<DatosDePublicaciones> {
  const [versiones, estados, categorias] = await Promise.all([
    repositorio.listarUltimasVersiones(),
    repositorio.listarEstadosPublicos(),
    repositorio.nombresDeCategorias(),
  ])
  const publicos = new Map(estados.map(({ id, estado }) => [id, estado]))
  const todas = versiones.map((v) => ({
    id: v.id,
    titulo: v.titulo,
    categoria: v.categoria === null ? null : (categorias.get(v.categoria) ?? null),
    estado: estadoDePublicacion(publicos.get(v.id), v.estado),
    fecha: v.fechaDePublicacion,
    imagen: v.imagen,
  }))
  const { publicaciones, ...pagina } = paginaDePublicaciones(todas, consulta)
  const ids = publicaciones.flatMap((p) => (p.imagen === null ? [] : [p.imagen]))
  const miniaturas = new Map((await repositorio.miniaturas(ids)).map((i) => [i.id, i]))
  const filas = publicaciones.map(({ imagen, ...p }) => ({
    ...p,
    imagen: imagen === null ? null : (miniaturas.get(imagen) ?? null),
    conImagen: imagen !== null,
  }))
  return { ...pagina, hayPublicaciones: versiones.length > 0, filas }
}
