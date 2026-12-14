'use client'

import Image from 'next/image'
import { useState } from 'react'

import { migasDeLaPublicacion } from '@/modulos/blog/dominio/migas-del-blog'

import type { FormularioDePublicacion } from '../../dominio/formulario-de-publicacion'
import type { ImagenElegida } from '../../dominio/selector-de-imagen'
import type { EtiquetaDelPanel } from '../../dominio/taxonomias'
import { FiltrosSegmentados } from '../comunes/filtros-segmentados'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '../ui/sheet'
import { ContenidoDeLaVistaPrevia } from './contenido-de-la-vista-previa'
import {
  ChipsDeVistaPrevia,
  MigasDeVistaPrevia,
  PortadaDeVistaPrevia,
  textoDeLaFecha,
  tituloOProvisional,
} from './piezas-de-la-vista-previa'

interface Props {
  abierta: boolean
  alCerrar: () => void
  formulario: FormularioDePublicacion
  categorias: readonly EtiquetaDelPanel[]
  etiquetas: readonly EtiquetaDelPanel[]
  imagenes: ReadonlyMap<number, ImagenElegida>
  // Título de `pagina-del-blog`: la primera miga, como en el sitio.
  tituloDelBlog: string
}

type PropsDePieza = Omit<Props, 'abierta' | 'alCerrar'>

type Modo = 'articulo' | 'listado'

const categoriaDe = ({ formulario, categorias }: PropsDePieza) =>
  categorias.find((c) => c.id === formulario.categoria) ?? null

const etiquetasDe = ({ formulario, etiquetas }: PropsDePieza) =>
  formulario.etiquetas.flatMap((id) => etiquetas.find((e) => e.id === id) ?? [])

// El artículo como lo arma el sitio: migas «Blog › Categoría», título, fecha, extracto, etiquetas,
// imagen principal y contenido.
function Articulo(props: PropsDePieza) {
  const { formulario, imagenes, tituloDelBlog } = props
  const fecha = textoDeLaFecha(formulario.fecha)
  return (
    <article className="mx-auto grid max-w-[42rem] gap-3 bg-white px-5 pt-6 pb-8 text-[#1f2d3d]">
      <MigasDeVistaPrevia migas={migasDeLaPublicacion(tituloDelBlog, categoriaDe(props))} />
      <h3 className="font-marca text-[1.9rem] leading-[1.15] text-[#0f3354]">
        {tituloOProvisional(formulario)}
      </h3>
      {fecha && <span className="text-[0.8125rem] text-[#4b5b6d]">{fecha}</span>}
      {formulario.extracto.trim() && (
        <p className="text-[1.05rem] text-[#4b5b6d]">{formulario.extracto.trim()}</p>
      )}
      <ChipsDeVistaPrevia etiquetas={etiquetasDe(props)} />
      {formulario.imagen && (
        <Image
          src={formulario.imagen.url}
          alt={formulario.imagen.alt}
          width={formulario.imagen.ancho ?? 800}
          height={formulario.imagen.alto ?? 450}
          sizes="42rem"
          className="mt-2 h-auto w-full rounded-lg"
        />
      )}
      {formulario.contenido ? (
        <ContenidoDeLaVistaPrevia contenido={formulario.contenido} imagenes={imagenes} />
      ) : (
        <p>El contenido guardado se muestra en el sitio tal cual.</p>
      )}
    </article>
  )
}

// La tarjeta de /blog: toda ella abre la publicación (en el sitio, el título se resalta al pasar
// por encima); sin imagen lleva la marca del estudio.
function Tarjeta(props: PropsDePieza) {
  const { formulario } = props
  const categoria = categoriaDe(props)
  const fecha = textoDeLaFecha(formulario.fecha)
  return (
    <article className="group mx-auto grid max-w-[22rem] overflow-hidden rounded-[0.9rem] border border-[#dbe3ec] bg-white shadow-[0_6px_18px_rgb(15_51_84/0.06)] transition-[transform,box-shadow] hover:-translate-y-1 hover:shadow-[0_14px_28px_rgb(15_51_84/0.12)] motion-reduce:transition-none">
      <PortadaDeVistaPrevia formulario={formulario} tamano="22rem" />
      <div className="grid gap-2 px-4 pt-3 pb-4">
        <span className="flex flex-wrap gap-x-3 text-[0.8125rem] text-[#4b5b6d]">
          {categoria && (
            <span className="font-bold tracking-[0.05em] text-[#1d629c] uppercase">
              {categoria.nombre}
            </span>
          )}
          {fecha}
        </span>
        <h3 className="font-marca text-[1.15rem] leading-[1.2] text-[#0f3354] group-hover:text-[#1d629c] group-hover:underline">
          {tituloOProvisional(formulario)}
        </h3>
        <p className="text-[0.8125rem] text-[#4b5b6d]">{formulario.extracto.trim()}</p>
        <ChipsDeVistaPrevia etiquetas={etiquetasDe(props)} />
      </div>
    </article>
  )
}

const MODOS = [
  { valor: 'articulo', texto: 'El artículo' },
  { valor: 'listado', texto: 'En el listado del blog' },
] as const

// Vista previa (versión del panel) del artículo y de su tarjeta en el listado del blog, con lo que
// está escrito, aunque no se haya guardado.
export function VistaPreviaDeLaPublicacion({ abierta, alCerrar, ...pieza }: Props) {
  const [modo, setModo] = useState<Modo>('articulo')
  return (
    <Sheet open={abierta} onOpenChange={(abrir) => !abrir && alCerrar()}>
      <SheetContent className="w-full gap-0 overflow-y-auto bg-background p-0 sm:max-w-3xl">
        <SheetHeader className="gap-3 border-b bg-card px-5 pt-5 pb-4">
          <SheetTitle className="text-lg font-[650]">Vista previa</SheetTitle>
          <SheetDescription className="sr-only">
            Cómo se verá la publicación en el blog.
          </SheetDescription>
          <FiltrosSegmentados
            aria-label="Ver como"
            opciones={MODOS}
            actual={modo}
            alElegir={setModo}
          />
        </SheetHeader>
        <div className="p-5">
          {modo === 'articulo' ? <Articulo {...pieza} /> : <Tarjeta {...pieza} />}
        </div>
      </SheetContent>
    </Sheet>
  )
}
