'use client'

import { ArrowRight } from 'lucide-react'
import { useState } from 'react'

import { type EquivalenciaDelPanel, filtrarEquivalencias } from '../../dominio/equivalencias'
import { Buscador } from '../comunes/buscador'
import { Button } from '../ui/button'

interface Props {
  equivalencias: readonly EquivalenciaDelPanel[]
  alEditar: (id: number) => void
}

// Una fila: la palabra, la flecha y el término del catálogo. En celulares el término baja.
function Fila({
  equivalencia,
  alEditar,
}: {
  equivalencia: EquivalenciaDelPanel
  alEditar: Props['alEditar']
}) {
  const { id, palabra, termino } = equivalencia
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-5 py-3 last:border-b-0">
      <p className="flex min-w-0 flex-1 basis-56 flex-wrap items-center gap-x-2 gap-y-0.5">
        <button
          type="button"
          onClick={() => alEditar(id)}
          className="text-left font-[650] [overflow-wrap:anywhere] text-foreground hover:text-primary hover:underline"
        >
          {palabra}
        </button>
        <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        <span className="sr-only">se busca como</span>
        <span className="text-muted-foreground [overflow-wrap:anywhere]">{termino}</span>
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="bg-card"
        aria-label={`Editar «${palabra}»`}
        onClick={() => alEditar(id)}
      >
        Editar
      </Button>
    </li>
  )
}

// Buscador (en el navegador: son pocas), la lista en orden alfabético y cuántas se muestran.
export function ListaDeEquivalencias({ equivalencias, alEditar }: Props) {
  const [busqueda, setBusqueda] = useState('')
  const mostradas = filtrarEquivalencias(equivalencias, busqueda)
  return (
    <>
      <div className="flex flex-wrap items-center gap-3 border-b px-4 py-3">
        <Buscador
          id="buscar-equivalencias"
          etiqueta="Buscar equivalencias"
          placeholder="Buscar por palabra o término"
          valor={busqueda}
          alCambiar={setBusqueda}
        />
      </div>
      {mostradas.length > 0 ? (
        <ul>
          {mostradas.map((equivalencia) => (
            <Fila key={equivalencia.id} equivalencia={equivalencia} alEditar={alEditar} />
          ))}
        </ul>
      ) : (
        <p className="px-4 py-8 text-center text-sm text-muted-foreground">
          Ninguna equivalencia coincide con la búsqueda.
        </p>
      )}
      <p aria-live="polite" className="border-t px-4 py-3 text-[0.8125rem] text-muted-foreground">
        {`Mostrando ${mostradas.length} de ${equivalencias.length}`}
      </p>
    </>
  )
}
