import type { ImagenElegida } from '../dominio/selector-de-imagen'
import type { EnlaceASeccion } from '../dominio/nota-del-ancla'
import { leerIdDeSeccion, type SeccionParaEditar } from '../dominio/seccion-del-inicio'
import type { ValorDelPanel } from '../dominio/valores'
import type { VistaPreviaDePlanes } from '../dominio/vista-previa-de-planes'

// Lo que acompaña al formulario de cada tipo de sección: los datos reales de las listas que
// muestra (para su vista previa y su resumen), leídos con los permisos de quien entra.
export type ContextoDeSeccion =
  | { tipo: 'quienes-somos' }
  | { tipo: 'servicios'; areas: { codigo: string; nombreCorto: string }[] }
  | { tipo: 'planes'; vista: VistaPreviaDePlanes; planes: number; filas: number }
  | { tipo: 'por-que-elegirnos'; valores: ValorDelPanel[] }
  | {
      tipo: 'clientes'
      logos: { id: number; nombre: string; logo: ImagenElegida | null }[]
      porConfirmar: number
    }
  | { tipo: 'contacto'; sedes: string[] }

export interface SeccionLeidaParaEditar {
  seccion: SeccionParaEditar
  // Las anclas de las demás secciones (sin `#`): la de esta no puede repetirlas.
  otrasAnclas: string[]
  // Los ítems del menú y los botones del carrusel que llevan a alguna sección.
  enlaces: EnlaceASeccion[]
  contexto: ContextoDeSeccion
}

export interface RepositorioDeLecturaDeSeccion {
  // `null` si la página no tiene una sección editable con ese id.
  leerSeccion(id: string): Promise<SeccionLeidaParaEditar | null>
}

// El id de la sección llega en la URL: lo que no tiene forma de id no se consulta.
export async function obtenerEdicionDeSeccion(
  repositorio: RepositorioDeLecturaDeSeccion,
  seccionEnLaUrl: unknown,
): Promise<SeccionLeidaParaEditar | null> {
  const id = leerIdDeSeccion(seccionEnLaUrl)
  return id ? repositorio.leerSeccion(id) : null
}
