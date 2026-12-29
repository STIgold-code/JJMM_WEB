import { AREAS_DE_SERVICIO } from './areas-de-servicio'
import { MEDIOS } from './medios'
import { CLIENTES, VALORES } from './nosotros'
import { PAGINA_DE_INICIO } from './pagina-de-inicio'
import { CARACTERISTICAS, PLANES } from './planes'
import { PAGINA_DEL_BLOG } from './paginas'
import { CONFIGURACION, NAVEGACION, SEDES } from './sitio'
import type { DatosDeSemilla } from './tipos'

// Contenido real del sitio actual (inicio v4 y PRODUCT.md). Nada se inventa: lo que falta
// confirmar está marcado en cada archivo y en L7 del plan. La guía de clientes no se carga:
// es información interna y vive en el portal de clientes de SigeMype.
export const SEMILLA: DatosDeSemilla = {
  medios: MEDIOS,
  configuracion: CONFIGURACION,
  navegacion: NAVEGACION,
  sedes: SEDES,
  paginaDeInicio: PAGINA_DE_INICIO,
  areas: AREAS_DE_SERVICIO,
  planes: PLANES,
  caracteristicas: CARACTERISTICAS,
  valores: VALORES,
  clientes: CLIENTES,
  blog: PAGINA_DEL_BLOG,
}
