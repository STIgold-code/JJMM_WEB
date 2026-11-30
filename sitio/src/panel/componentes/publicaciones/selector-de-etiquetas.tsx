'use client'

import { X } from 'lucide-react'
import Link from 'next/link'

import { MAXIMO_DE_ETIQUETAS } from '../../dominio/envio-de-publicacion'
import { RUTA_DE_CATEGORIAS_Y_ETIQUETAS } from '../../dominio/publicaciones'
import type { EtiquetaDelPanel } from '../../dominio/taxonomias'
import { CLASE_DE_AYUDA } from '../comunes/campo'
import { MensajeDeError } from '../comunes/mensaje-de-error'
import { AltaEnLinea } from './alta-en-linea'
import { ChipDeEtiqueta } from './chip-de-etiqueta'
import { useAltaEnLinea } from './use-alta-en-linea'

interface Props {
  etiquetas: readonly EtiquetaDelPanel[]
  elegidas: readonly number[]
  error?: string
  alCambiar: (ids: number[]) => void
}

interface PropsDeElegidas {
  lista: readonly EtiquetaDelPanel[]
  elegidas: readonly number[]
  alQuitar: (id: number) => void
}

function Elegidas({ lista, elegidas, alQuitar }: PropsDeElegidas) {
  const chips = elegidas.flatMap((id) => lista.find((e) => e.id === id) ?? [])
  if (chips.length === 0) return <p className={CLASE_DE_AYUDA}>Sin etiquetas. Son opcionales.</p>
  return (
    <ul aria-labelledby="pub-etiquetas-titulo" className="flex flex-wrap gap-[0.4rem]">
      {chips.map((etiqueta) => (
        <li key={etiqueta.id}>
          <ChipDeEtiqueta color={etiqueta.color}>
            {etiqueta.nombre}
            <button
              type="button"
              onClick={() => alQuitar(etiqueta.id)}
              aria-label={`Quitar la etiqueta ${etiqueta.nombre}`}
              className="-mr-1 grid size-5 place-items-center rounded-full hover:bg-foreground/10"
            >
              <X aria-hidden="true" className="size-3" />
            </button>
          </ChipDeEtiqueta>
        </li>
      ))}
    </ul>
  )
}

// Etiquetas (opcionales): chips de las elegidas y un campo para elegir una existente o crearla.
export function SelectorDeEtiquetas({ etiquetas, elegidas, error, alCambiar }: Props) {
  const { lista, creando, usar } = useAltaEnLinea('etiqueta', etiquetas)
  const agregar = (nombre: string) =>
    usar(nombre, (etiqueta) => {
      if (!elegidas.includes(etiqueta.id)) alCambiar([...elegidas, etiqueta.id])
    })
  return (
    <div role="group" aria-labelledby="pub-etiquetas-titulo" className="grid gap-[0.4rem]">
      <span id="pub-etiquetas-titulo" className="text-sm font-semibold">
        Etiquetas
      </span>
      <Elegidas
        lista={lista}
        elegidas={elegidas}
        alQuitar={(id) => alCambiar(elegidas.filter((e) => e !== id))}
      />
      <AltaEnLinea
        id="pub-etiqueta-nueva"
        etiqueta="Agregar una etiqueta"
        placeholder="Escribe o elige una"
        textoDelBoton="Agregar"
        textoMientras="Agregando…"
        ocupado={creando}
        deshabilitado={elegidas.length >= MAXIMO_DE_ETIQUETAS}
        sugerencias={lista.filter((e) => !elegidas.includes(e.id)).map((e) => e.nombre)}
        describe="pub-etiquetas-ayuda"
        alAgregar={agregar}
      />
      <p id="pub-etiquetas-ayuda" className={CLASE_DE_AYUDA}>
        Si no existe, se crea. Colores y nombres en{' '}
        <Link href={RUTA_DE_CATEGORIAS_Y_ETIQUETAS} className="text-primary underline">
          Categorías y etiquetas
        </Link>
        .
      </p>
      {error && <MensajeDeError id="pub-etiquetas-error" texto={error} />}
    </div>
  )
}
