import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ExploradorDelCatalogo } from '@/modulos/codigo-de-producto/componentes/explorador-del-catalogo'
import { metadatosDelBuscador } from '@/modulos/codigo-de-producto/componentes/metadatos-del-buscador'
import {
  buscarCodigos,
  describirCatalogo,
  explorarCatalogo,
  obtenerMarcoDelBuscador,
} from '@/modulos/codigo-de-producto/componentes/obtener-codigo-de-producto'
import { PaginaDelBuscador } from '@/modulos/codigo-de-producto/componentes/pagina-del-buscador'
import { ResultadosDeBusqueda } from '@/modulos/codigo-de-producto/componentes/resultados-de-busqueda'
import { CLAVE_RAIZ } from '@/modulos/codigo-de-producto/dominio/catalogo'
import { migasVisibles } from '@/modulos/codigo-de-producto/dominio/migas-del-buscador'
import {
  leerParametrosDelBuscador,
  type ValoresDeLaUrl,
} from '@/modulos/codigo-de-producto/dominio/paginado'

import { DatosEstructuradosDelBuscador } from './datos-estructurados-del-buscador'
import { equivalenciasVigentes } from './equivalencias'

interface PropsDelBuscador {
  searchParams: Promise<ValoresDeLaUrl>
}

export async function generateMetadata({ searchParams }: PropsDelBuscador): Promise<Metadata> {
  return metadatosDelBuscador(leerParametrosDelBuscador(await searchParams).consulta)
}

async function vistaDeLaConsulta(consulta: string, cantidad: number, whatsapp: string | null) {
  if (!consulta) {
    const vista = await explorarCatalogo(CLAVE_RAIZ, cantidad)
    if (!vista) notFound()
    return { estado: '', contenido: <ExploradorDelCatalogo vista={vista} /> }
  }
  const resultado = await buscarCodigos(consulta, cantidad, await equivalenciasVigentes())
  return {
    estado: resultado.estado,
    contenido: <ResultadosDeBusqueda resultado={resultado} whatsapp={whatsapp} />,
  }
}

// /blog/herramientas/codigo-de-producto-sunat: buscador (`?q=`) y raíz del explorador (S2–S7).
export default async function PaginaDelCodigoDeProducto({ searchParams }: PropsDelBuscador) {
  const { consulta, cantidad } = leerParametrosDelBuscador(await searchParams)
  const [marco, descripcion] = await Promise.all([obtenerMarcoDelBuscador(), describirCatalogo()])
  const { estado, contenido } = await vistaDeLaConsulta(consulta, cantidad, marco.whatsapp)
  return (
    <>
      <DatosEstructuradosDelBuscador ruta={[]} />
      <PaginaDelBuscador
        migas={migasVisibles(marco.tituloDelBlog, false)}
        consulta={consulta}
        estado={estado}
        whatsapp={marco.whatsapp}
        descripcion={descripcion}
      >
        {contenido}
      </PaginaDelBuscador>
    </>
  )
}
