import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ExploradorDelCatalogo } from '@/modulos/codigo-de-producto/componentes/explorador-del-catalogo'
import { metadatosDelNivel } from '@/modulos/codigo-de-producto/componentes/metadatos-del-buscador'
import {
  describirCatalogo,
  explorarCatalogo,
  obtenerMarcoDelBuscador,
} from '@/modulos/codigo-de-producto/componentes/obtener-codigo-de-producto'
import { PaginaDelBuscador } from '@/modulos/codigo-de-producto/componentes/pagina-del-buscador'
import { esClaveDeNivel } from '@/modulos/codigo-de-producto/dominio/catalogo'
import { migasVisibles } from '@/modulos/codigo-de-producto/dominio/migas-del-buscador'
import {
  leerParametrosDelBuscador,
  type ValoresDeLaUrl,
} from '@/modulos/codigo-de-producto/dominio/paginado'

import { DatosEstructuradosDelBuscador } from '../datos-estructurados-del-buscador'

interface PropsDelNivel {
  params: Promise<{ nivel: string }>
  searchParams: Promise<ValoresDeLaUrl>
}

// Solo claves de 2, 4 o 6 dígitos que existen; cualquier otra cosa es 404.
async function leerVista({ params, searchParams }: PropsDelNivel) {
  const { nivel } = await params
  if (!esClaveDeNivel(nivel)) return null
  const { cantidad } = leerParametrosDelBuscador(await searchParams)
  return explorarCatalogo(nivel, cantidad)
}

export async function generateMetadata(props: PropsDelNivel): Promise<Metadata> {
  const vista = await leerVista(props)
  return vista ? metadatosDelNivel(vista) : {}
}

// /blog/herramientas/codigo-de-producto-sunat/<clave>: un segmento, una familia o una clase (S4).
export default async function PaginaDeNivel(props: PropsDelNivel) {
  const vista = await leerVista(props)
  if (!vista) notFound()
  const [marco, descripcion] = await Promise.all([obtenerMarcoDelBuscador(), describirCatalogo()])
  return (
    <>
      <DatosEstructuradosDelBuscador ruta={vista.ruta} />
      <PaginaDelBuscador
        migas={migasVisibles(marco.tituloDelBlog, true)}
        consulta=""
        estado=""
        whatsapp={marco.whatsapp}
        descripcion={descripcion}
      >
        <ExploradorDelCatalogo vista={vista} />
      </PaginaDelBuscador>
    </>
  )
}
