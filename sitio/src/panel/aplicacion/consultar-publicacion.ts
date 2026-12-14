import {
  contenidoVacio,
  revisarContenido,
  textoPlanoDelContenido,
} from '@/modulos/blog/dominio/contenido-de-publicacion'
import {
  type EstadoDePublicacion,
  estadoDePublicacion,
  estaPublicada,
} from '../dominio/estado-de-publicacion'
import { fechaYHoraEnLima } from '../dominio/fecha-y-hora-en-lima'
import type { FormularioDePublicacion } from '../dominio/formulario-de-publicacion'
import { leerId } from '../dominio/identificadores'
import type { ImagenElegida } from '../dominio/selector-de-imagen'
import type { EtiquetaDelPanel } from '../dominio/taxonomias'

// La última versión guardada de una publicación (lo que edita el panel) y su estado público.
export interface PublicacionGuardada {
  id: number
  titulo: string
  slug: string
  extracto: string
  imagen: number | null
  categoria: number | null
  etiquetas: number[]
  fechaDePublicacion: string | null
  seo: { titulo: string | null; descripcion: string | null }
  contenido: unknown
  actualizadoEn: string
  estadoDeLaVersion: 'draft' | 'published' | null
  // La fila principal: lo que ve el público.
  publica: { estado: 'draft' | 'published' | null; slug: string | null }
}

export interface RepositorioDeEdicionDePublicaciones {
  buscar(id: number): Promise<PublicacionGuardada | null>
  listarCategorias(): Promise<EtiquetaDelPanel[]>
  listarEtiquetas(): Promise<EtiquetaDelPanel[]>
  imagenes(ids: readonly number[]): Promise<ImagenElegida[]>
  nombreDelSitio(): Promise<string>
  // Título de `pagina-del-blog`: la primera miga de la vista previa, como en el sitio.
  tituloDelBlog(): Promise<string>
}

// Lo que necesita la pantalla de edición (o de una publicación nueva, con `publicacion` nula).
export interface DatosDeEdicionDePublicacion {
  publicacion: {
    id: number
    estado: EstadoDePublicacion
    actualizadoEn: string
    // Dirección con que está en el blog (para avisar si se cambia), o `null`.
    slugPublico: string | null
  } | null
  formulario: FormularioDePublicacion
  // `false`: el contenido guardado tiene algo que el editor no admite y se muestra sin editar.
  contenidoEditable: boolean
  // Su texto, párrafo por párrafo, para mostrarlo sin editar.
  textoDelContenido: string[]
  // Las categorías llegan con la forma de las etiquetas (color «azul», que no usan).
  categorias: EtiquetaDelPanel[]
  etiquetas: EtiquetaDelPanel[]
  // Imágenes del contenido, para mostrarlas en el editor.
  imagenesDelContenido: ImagenElegida[]
  nombreDelSitio: string
  tituloDelBlog: string
}

const FORMULARIO_NUEVO = (ahora: Date): FormularioDePublicacion => ({
  titulo: '',
  slug: '',
  slugManual: false,
  extracto: '',
  imagen: null,
  categoria: null,
  etiquetas: [],
  fecha: fechaYHoraEnLima(ahora),
  seoTitulo: '',
  seoDescripcion: '',
  contenido: contenidoVacio(),
})

// Un contenido que el editor no admite va como `null`: al guardar, el servidor lo deja tal cual.
function formularioDe(
  p: PublicacionGuardada,
  imagen: ImagenElegida | null,
  editable: boolean,
  ahora: Date,
): FormularioDePublicacion {
  return {
    titulo: p.titulo,
    slug: p.slug,
    slugManual: true,
    extracto: p.extracto,
    imagen,
    categoria: p.categoria,
    etiquetas: p.etiquetas,
    fecha: fechaYHoraEnLima(p.fechaDePublicacion ? new Date(p.fechaDePublicacion) : ahora),
    seoTitulo: p.seo.titulo ?? '',
    seoDescripcion: p.seo.descripcion ?? '',
    contenido: editable ? p.contenido : null,
  }
}

async function comunes(repositorio: RepositorioDeEdicionDePublicaciones) {
  const [categorias, etiquetas, nombreDelSitio, tituloDelBlog] = await Promise.all([
    repositorio.listarCategorias(),
    repositorio.listarEtiquetas(),
    repositorio.nombreDelSitio(),
    repositorio.tituloDelBlog(),
  ])
  return { categorias, etiquetas, nombreDelSitio, tituloDelBlog }
}

export async function obtenerNuevaPublicacion(
  repositorio: RepositorioDeEdicionDePublicaciones,
  ahora: Date,
): Promise<DatosDeEdicionDePublicacion> {
  const base = {
    formulario: FORMULARIO_NUEVO(ahora),
    contenidoEditable: true,
    textoDelContenido: [],
  }
  return { ...base, ...(await comunes(repositorio)), publicacion: null, imagenesDelContenido: [] }
}

// El id llega de la URL: si no es un id o no existe, `null` (la página muestra «no existe»).
export async function obtenerEdicionDePublicacion(
  repositorio: RepositorioDeEdicionDePublicaciones,
  idDeLaUrl: unknown,
  ahora: Date,
): Promise<DatosDeEdicionDePublicacion | null> {
  const id = leerId(idDeLaUrl)
  const guardada = id === null ? null : await repositorio.buscar(id)
  if (!guardada) return null
  const revision = revisarContenido(guardada.contenido)
  const idsDelContenido = revision.soportado ? revision.imagenes : []
  const ids = guardada.imagen === null ? idsDelContenido : [guardada.imagen, ...idsDelContenido]
  const [datos, imagenes] = await Promise.all([comunes(repositorio), repositorio.imagenes(ids)])
  const principal = imagenes.find((i) => i.id === guardada.imagen) ?? null
  const estado = estadoDePublicacion(guardada.publica.estado, guardada.estadoDeLaVersion)
  return {
    ...datos,
    publicacion: {
      id: guardada.id,
      estado,
      actualizadoEn: guardada.actualizadoEn,
      slugPublico: estaPublicada(estado) ? guardada.publica.slug : null,
    },
    formulario: formularioDe(guardada, principal, revision.soportado, ahora),
    contenidoEditable: revision.soportado,
    textoDelContenido: revision.soportado ? [] : textoPlanoDelContenido(guardada.contenido),
    imagenesDelContenido: imagenes.filter((i) => idsDelContenido.includes(i.id)),
  }
}
