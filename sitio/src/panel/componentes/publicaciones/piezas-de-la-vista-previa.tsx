import Image from 'next/image'

import { formatearFechaDePublicacion } from '@/modulos/blog/dominio/fecha-de-publicacion'
import type { MigaVisible } from '@/modulos/blog/dominio/migas-del-blog'
import { MARCA_SIN_IMAGEN } from '@/modulos/blog/dominio/presentacion-del-listado'

import { instanteDeLima, leerFechaYHora } from '../../dominio/fecha-y-hora-en-lima'
import type { FormularioDePublicacion } from '../../dominio/formulario-de-publicacion'
import type { EtiquetaDelPanel } from '../../dominio/taxonomias'
import { ChipDeEtiqueta } from './chip-de-etiqueta'

// Piezas comunes de la vista previa del artículo y de su tarjeta (versión del panel: el sitio
// depende de su CSS). Siguen el marcado del sitio con sus mismas reglas de `modulos/blog/dominio`.

export function textoDeLaFecha(fecha: string): string | null {
  const leida = leerFechaYHora(fecha)
  return leida ? (formatearFechaDePublicacion(instanteDeLima(leida))?.texto ?? null) : null
}

export const tituloOProvisional = (formulario: FormularioDePublicacion): string =>
  formulario.titulo.trim() || 'Sin título'

// Migas sobre el título, como en el sitio. Sin enlaces: es una vista previa.
export function MigasDeVistaPrevia({ migas }: { migas: readonly MigaVisible[] }) {
  return (
    <p className="flex flex-wrap items-center gap-2 text-sm">
      {migas.map(({ nombre }, i) => (
        <span key={`${i}-${nombre}`} className="flex items-center gap-2">
          {i > 0 && <span aria-hidden="true">›</span>}
          <span className="font-semibold text-[#1d629c]">{nombre}</span>
        </span>
      ))}
    </p>
  )
}

export function ChipsDeVistaPrevia({ etiquetas }: { etiquetas: readonly EtiquetaDelPanel[] }) {
  if (etiquetas.length === 0) return null
  return (
    <p className="flex flex-wrap gap-2">
      {etiquetas.map((e) => (
        <ChipDeEtiqueta key={e.id} color={e.color}>
          {e.nombre}
        </ChipDeEtiqueta>
      ))}
    </p>
  )
}

// La imagen principal o, sin ella, el bloque teñido con la marca que pone el sitio (16:9).
export function PortadaDeVistaPrevia({
  formulario,
  tamano,
}: {
  formulario: FormularioDePublicacion
  tamano: string
}) {
  return (
    <span className="relative grid aspect-video place-items-center bg-linear-to-br from-[#eaf1f8] to-[#d6e4f1]">
      {formulario.imagen ? (
        <Image src={formulario.imagen.url} alt="" fill sizes={tamano} className="object-cover" />
      ) : (
        <Image
          src={MARCA_SIN_IMAGEN.src}
          alt=""
          width={MARCA_SIN_IMAGEN.ancho}
          height={MARCA_SIN_IMAGEN.alto}
          unoptimized
          className="h-auto w-[36%]"
        />
      )}
    </span>
  )
}
