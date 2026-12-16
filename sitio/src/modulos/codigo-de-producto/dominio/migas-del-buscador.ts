import type { Miga } from '@/compartido/dominio/json-ld'
import {
  type MigaVisible,
  TITULO_DEL_BLOG_POR_DEFECTO,
} from '@/modulos/blog/dominio/migas-del-blog'
import { RUTA_DEL_BLOG } from '@/modulos/blog/dominio/rutas-del-blog'

import type { PasoDeRuta } from './explorador'
import { NOMBRE_DEL_BUSCADOR, RUTA_DEL_BUSCADOR, rutaDeNivel } from './rutas'

// Migas del buscador: visibles («Blog › Código de producto SUNAT») y las del BreadcrumbList, con
// el mismo título del blog que el resto del sitio.

const nombreDelBlog = (titulo: string): string => titulo.trim() || TITULO_DEL_BLOG_POR_DEFECTO

// En el buscador la última miga es la página actual; en un nivel, enlaza al buscador.
export function migasVisibles(tituloDelBlog: string, enUnNivel: boolean): MigaVisible[] {
  return [
    { nombre: nombreDelBlog(tituloDelBlog), ruta: RUTA_DEL_BLOG },
    { nombre: NOMBRE_DEL_BUSCADOR, ruta: enUnNivel ? RUTA_DEL_BUSCADOR : null },
  ]
}

// Inicio › Blog › Código de producto SUNAT › cada nivel hasta el actual.
export function migasDeDatos(
  nombreDelSitio: string,
  tituloDelBlog: string,
  ruta: readonly PasoDeRuta[],
): Miga[] {
  return [
    { nombre: nombreDelSitio, ruta: '/' },
    { nombre: nombreDelBlog(tituloDelBlog), ruta: RUTA_DEL_BLOG },
    { nombre: NOMBRE_DEL_BUSCADOR, ruta: RUTA_DEL_BUSCADOR },
    ...ruta.map(({ clave, nombre }) => ({
      nombre: `${clave} · ${nombre}`,
      ruta: rutaDeNivel(clave),
    })),
  ]
}
