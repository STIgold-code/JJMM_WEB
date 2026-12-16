import type { Metadata } from 'next'

import { codigoCompleto } from '../dominio/catalogo'
import { RUTA_DEL_BUSCADOR, rutaDeNivel } from '../dominio/rutas'

// Metadatos del buscador (S7). Las URL son relativas: el layout define `metadataBase`.

const TITULO = 'Código de producto SUNAT: búscalo por nombre o código'
const DESCRIPCION =
  'Escribe lo que vendes o un código y copia el número de 8 dígitos que va en tu factura o ' +
  'boleta electrónica. Catálogo UNSPSC versión 14, el que SUNAT usa como código de producto.'

// Una búsqueda (`?q=`) no se indexa: su canonical es el buscador sin consulta.
export function metadatosDelBuscador(consulta: string): Metadata {
  return {
    title: TITULO,
    description: DESCRIPCION,
    alternates: { canonical: RUTA_DEL_BUSCADOR },
    openGraph: { type: 'website', title: TITULO, description: DESCRIPCION, url: RUTA_DEL_BUSCADOR },
    ...(consulta ? { robots: { index: false, follow: true } } : {}),
  }
}

interface NivelDeMetadatos {
  clave: string
  titulo: string
  // «12 familias», «3 clases», «8 productos».
  conteo: string
}

// Cada nivel tiene su título («502023 · Bebidas no alcohólicas») y su canonical.
export function metadatosDelNivel({ clave, titulo, conteo }: NivelDeMetadatos): Metadata {
  const tituloDelNivel = `${clave} · ${titulo}`
  const descripcion =
    `Código de producto SUNAT ${codigoCompleto(clave)}: ${titulo}. ${conteo} del catálogo ` +
    'UNSPSC con el número de 8 dígitos que va en tu factura o boleta electrónica.'
  const url = rutaDeNivel(clave)
  return {
    title: tituloDelNivel,
    description: descripcion,
    alternates: { canonical: url },
    openGraph: { type: 'website', title: tituloDelNivel, description: descripcion, url },
  }
}
