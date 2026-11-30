'use client'

import { type LucideIcon, Plus } from 'lucide-react'

import {
  rutaPublica,
  textoDePublicaciones,
  type TipoDeTaxonomia,
} from '../../../dominio/taxonomias'
import { EstadoVacio } from '../../comunes/estado-vacio'
import { Button } from '../../ui/button'
import { ChipDeEtiqueta } from '../chip-de-etiqueta'
import type { TaxonomiaConUso } from './hoja-de-taxonomia'

interface Props {
  tipo: TipoDeTaxonomia
  titulo: string
  descripcion: string
  vacio: { titulo: string; texto: string; Icono: LucideIcon }
  lista: readonly TaxonomiaConUso[]
  alAbrir: (actual: TaxonomiaConUso | null) => void
}

const NUEVA = { categoria: 'Nueva categoría', etiqueta: 'Nueva etiqueta' } as const

function Fila({
  tipo,
  taxonomia,
  alAbrir,
}: {
  tipo: TipoDeTaxonomia
  taxonomia: TaxonomiaConUso
  alAbrir: Props['alAbrir']
}) {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b px-5 py-3 last:border-b-0">
      <div className="grid min-w-0 flex-1 basis-48 gap-0.5">
        {tipo === 'etiqueta' ? (
          <span>
            <ChipDeEtiqueta color={taxonomia.color}>{taxonomia.nombre}</ChipDeEtiqueta>
          </span>
        ) : (
          <strong className="font-[650] [overflow-wrap:anywhere]">{taxonomia.nombre}</strong>
        )}
        <span className="text-[0.8125rem] text-muted-foreground [overflow-wrap:anywhere]">
          {rutaPublica(tipo, taxonomia.slug)}
        </span>
      </div>
      <span className="text-sm whitespace-nowrap text-muted-foreground">
        {textoDePublicaciones(taxonomia.publicaciones)}
      </span>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="bg-card"
        aria-label={`Editar «${taxonomia.nombre}»`}
        onClick={() => alAbrir(taxonomia)}
      >
        Editar
      </Button>
    </li>
  )
}

// Una tarjeta de la pantalla: categorías o etiquetas, en orden alfabético, con cuántas publicaciones
// usan cada una, o su estado vacío.
export function ListaDeTaxonomias({ tipo, titulo, descripcion, vacio, lista, alAbrir }: Props) {
  const id = `titulo-${tipo}`
  return (
    <section
      aria-labelledby={id}
      className="rounded-lg border bg-card text-card-foreground shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b px-5 py-4">
        <div className="grid gap-0.5">
          <h2 id={id} className="text-[1.0625rem] leading-[1.35] font-[650]">
            {titulo}
          </h2>
          <p className="text-sm text-muted-foreground">{descripcion}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="bg-card"
          onClick={() => alAbrir(null)}
        >
          <Plus aria-hidden="true" />
          {NUEVA[tipo]}
        </Button>
      </div>
      {lista.length > 0 ? (
        <ul>
          {lista.map((taxonomia) => (
            <Fila key={taxonomia.id} tipo={tipo} taxonomia={taxonomia} alAbrir={alAbrir} />
          ))}
        </ul>
      ) : (
        <EstadoVacio Icono={vacio.Icono} titulo={vacio.titulo} texto={vacio.texto} />
      )}
    </section>
  )
}
