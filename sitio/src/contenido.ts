import type { CollectionConfig, GlobalConfig } from 'payload'

import { coleccionMedios } from './compartido/infraestructura/coleccion-medios'
import { globalConfiguracionDelSitio } from './compartido/infraestructura/global-configuracion-del-sitio'
import { sinUrlDeApi } from './compartido/infraestructura/panel/sin-url-de-api'
import {
  conRevalidacion,
  globalConRevalidacion,
} from './compartido/infraestructura/revalidacion/revalidacion-de-contenido'
import { coleccionCategorias } from './modulos/blog/infraestructura/coleccion-categorias'
import { coleccionEtiquetas } from './modulos/blog/infraestructura/coleccion-etiquetas'
import { coleccionPublicaciones } from './modulos/blog/infraestructura/coleccion-publicaciones'
import { globalPaginaDelBlog } from './modulos/blog/infraestructura/global-pagina-del-blog'
import { coleccionClientes } from './modulos/clientes/infraestructura/coleccion-clientes'
import { coleccionEquivalenciasDeProducto } from './modulos/codigo-de-producto/infraestructura/coleccion-equivalencias-de-producto'
import { coleccionMensajesDeContacto } from './modulos/contacto/infraestructura/coleccion-mensajes-de-contacto'
import { globalNavegacion } from './modulos/navegacion/infraestructura/global-navegacion'
import { coleccionValores } from './modulos/nosotros/infraestructura/coleccion-valores'
import { coleccionCaracteristicasDePlan } from './modulos/planes/infraestructura/coleccion-caracteristicas-de-plan'
import { coleccionInclusionesDePlan } from './modulos/planes/infraestructura/coleccion-inclusiones-de-plan'
import { coleccionPlanes } from './modulos/planes/infraestructura/coleccion-planes'
import { globalPaginaDeInicio } from './modulos/portada/infraestructura/global-pagina-de-inicio'
import { coleccionSedes } from './modulos/sedes/infraestructura/coleccion-sedes'
import { coleccionAreasDeServicio } from './modulos/servicios/infraestructura/coleccion-areas-de-servicio'
import { coleccionUsuarios } from './modulos/usuarios/infraestructura/coleccion-usuarios'

// Colecciones que el sitio público nunca lee: cambiarlas no invalida la caché. Los mensajes
// los crea el formulario de contacto (invalidar desde esa Server Action refrescaría la página
// del visitante) y los usuarios solo existen en el panel.
export const COLECCIONES_SIN_REVALIDACION = [
  coleccionMensajesDeContacto.slug,
  coleccionUsuarios.slug,
] as const

// Raíz de composición del modelo de datos: todas las colecciones y globales del panel.
// El orden define el orden dentro de cada grupo del menú del panel. Todo lo que el sitio
// público lee pasa por `conRevalidacion`, que invalida su caché al guardar en el panel. Todo
// pasa por `sinUrlDeApi`: el equipo no usa la pestaña «API».
//
// La guía de clientes (`avisos-para-clientes`, `vencimientos`, `cronogramas-sunat` y la global
// `guia-de-clientes`) ya no se registra: es información interna y vive en el portal de clientes
// de SigeMype. Sus tablas siguen en la base con sus datos; ninguna migración las borra.
export const COLECCIONES: CollectionConfig[] = [
  conRevalidacion(coleccionAreasDeServicio),
  conRevalidacion(coleccionPlanes),
  conRevalidacion(coleccionCaracteristicasDePlan),
  conRevalidacion(coleccionInclusionesDePlan),
  conRevalidacion(coleccionValores),
  conRevalidacion(coleccionClientes),
  conRevalidacion(coleccionPublicaciones),
  conRevalidacion(coleccionCategorias),
  conRevalidacion(coleccionEtiquetas),
  conRevalidacion(coleccionEquivalenciasDeProducto),
  coleccionMensajesDeContacto,
  conRevalidacion(coleccionSedes),
  conRevalidacion(coleccionMedios),
  coleccionUsuarios,
].map(sinUrlDeApi)

export const GLOBALES: GlobalConfig[] = [
  globalPaginaDeInicio,
  globalPaginaDelBlog,
  globalNavegacion,
  globalConfiguracionDelSitio,
]
  .map(globalConRevalidacion)
  .map(sinUrlDeApi)
