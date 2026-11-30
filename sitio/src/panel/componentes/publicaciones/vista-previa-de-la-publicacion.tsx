'use client'

import { ImageIcon } from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'

import { formatearFechaDePublicacion } from '@/modulos/blog/dominio/fecha-de-publicacion'

import { instanteDeLima, leerFechaYHora } from '../../dominio/fecha-y-hora-en-lima'
import type { FormularioDePublicacion } from '../../dominio/formulario-de-publicacion'
import type { ImagenElegida } from '../../dominio/selector-de-imagen'
import type { EtiquetaDelPanel } from '../../dominio/taxonomias'
import { FiltrosSegmentados } from '../comunes/filtros-segmentados'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '../ui/sheet'
import { ChipDeEtiqueta } from './chip-de-etiqueta'
import { ContenidoDeLaVistaPrevia } from './contenido-de-la-vista-previa'

interface Props {
  abierta: boolean
  alCerrar: () => void
  formulario: FormularioDePublicacion
  categorias: readonly EtiquetaDelPanel[]
  etiquetas: readonly EtiquetaDelPanel[]
  imagenes: ReadonlyMap<number, ImagenElegida>
}

type Modo = 'articulo' | 'listado'

function encabezado({ formulario, categorias }: Pick<Props, 'formulario' | 'categorias'>) {
  const fecha = leerFechaYHora(formulario.fecha)
  const categoria = categorias.find((c) => c.id === formulario.categoria)?.nombre ?? 'Sin categoría'
  const texto = fecha ? formatearFechaDePublicacion(instanteDeLima(fecha))?.texto : null
  return `${categoria}${texto ? ` · ${texto}` : ''}`
}

function Articulo({
  formulario,
  categorias,
  etiquetas,
  imagenes,
}: Omit<Props, 'abierta' | 'alCerrar'>) {
  const chips = formulario.etiquetas.flatMap((id) => etiquetas.find((e) => e.id === id) ?? [])
  return (
    <article className="mx-auto grid max-w-[42rem] gap-3 bg-white px-5 pt-6 pb-8 text-[#1f2d3d]">
      <span className="text-[0.8125rem] text-[#4b5b6d]">
        {encabezado({ formulario, categorias })}
      </span>
      <h3 className="font-marca text-[1.9rem] leading-[1.15] text-[#0f3354]">
        {formulario.titulo.trim() || 'Sin título'}
      </h3>
      {formulario.imagen && (
        <Image
          src={formulario.imagen.url}
          alt={formulario.imagen.alt}
          width={formulario.imagen.ancho ?? 800}
          height={formulario.imagen.alto ?? 450}
          sizes="42rem"
          className="h-auto w-full rounded-lg"
        />
      )}
      {formulario.contenido ? (
        <ContenidoDeLaVistaPrevia contenido={formulario.contenido} imagenes={imagenes} />
      ) : (
        <p>El contenido guardado se muestra en el sitio tal cual.</p>
      )}
      <p className="flex flex-wrap gap-2">
        {chips.map((e) => (
          <ChipDeEtiqueta key={e.id} color={e.color}>
            {e.nombre}
          </ChipDeEtiqueta>
        ))}
      </p>
    </article>
  )
}

function Tarjeta({ formulario, categorias }: Pick<Props, 'formulario' | 'categorias'>) {
  return (
    <article className="mx-auto grid max-w-[22rem] overflow-hidden rounded-lg border border-[#dbe3ec] bg-white">
      <span className="relative grid aspect-video place-items-center bg-[#eaf1f8]">
        {formulario.imagen ? (
          <Image src={formulario.imagen.url} alt="" fill sizes="22rem" className="object-cover" />
        ) : (
          <ImageIcon aria-hidden="true" className="size-8 text-[#4b5b6d]" />
        )}
      </span>
      <div className="grid gap-1 p-3">
        <span className="text-[0.8125rem] text-[#4b5b6d]">
          {encabezado({ formulario, categorias })}
        </span>
        <h3 className="font-marca text-[1.05rem] leading-[1.2] text-[#0f3354]">
          {formulario.titulo.trim() || 'Sin título'}
        </h3>
        <p className="text-xs text-[#4b5b6d]">{formulario.extracto.trim()}</p>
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
export function VistaPreviaDeLaPublicacion(props: Props) {
  const [modo, setModo] = useState<Modo>('articulo')
  return (
    <Sheet open={props.abierta} onOpenChange={(abrir) => !abrir && props.alCerrar()}>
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
          {modo === 'articulo' ? <Articulo {...props} /> : <Tarjeta {...props} />}
        </div>
      </SheetContent>
    </Sheet>
  )
}
