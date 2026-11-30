'use client'

import { ChevronDown, Plus } from 'lucide-react'
import { useState } from 'react'

import type { EtiquetaDelPanel } from '../../dominio/taxonomias'
import { CLASE_DE_AYUDA } from '../comunes/campo'
import { MensajeDeError } from '../comunes/mensaje-de-error'
import { Button } from '../ui/button'
import { Label } from '../ui/label'
import { AltaEnLinea } from './alta-en-linea'
import { useAltaEnLinea } from './use-alta-en-linea'

interface Props {
  categorias: readonly EtiquetaDelPanel[]
  valor: number | null
  error?: string
  alCambiar: (id: number) => void
}

const CLASE_DE_LA_LISTA =
  'h-9 w-full min-w-0 appearance-none rounded-md border border-input bg-card px-3 pr-9 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive md:text-sm'

function Lista({
  lista,
  valor,
  error,
  alCambiar,
}: Omit<Props, 'categorias'> & { lista: readonly EtiquetaDelPanel[] }) {
  return (
    <div className="relative">
      <select
        id="pub-categoria"
        value={valor ?? ''}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? 'pub-categoria-error' : undefined}
        onChange={(evento) => alCambiar(Number(evento.target.value))}
        className={CLASE_DE_LA_LISTA}
      >
        <option value="" disabled>
          Elige una categoría
        </option>
        {lista.map((c) => (
          <option key={c.id} value={c.id}>
            {c.nombre}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  )
}

// Categoría (obligatoria para publicar): lista de las existentes y alta en línea. Una vez elegida
// no se vuelve a «sin categoría» (la colección la exige).
export function SelectorDeCategoria(props: Props) {
  const { lista, creando, usar } = useAltaEnLinea('categoria', props.categorias)
  const [creandoNueva, setCreandoNueva] = useState(false)
  return (
    <div className="grid gap-[0.4rem]">
      <Label htmlFor="pub-categoria" className="font-semibold">
        Categoría
      </Label>
      <Lista {...props} lista={lista} />
      {props.error && <MensajeDeError id="pub-categoria-error" texto={props.error} />}
      {lista.length === 0 && (
        <p className={CLASE_DE_AYUDA}>Todavía no hay categorías: crea la primera.</p>
      )}
      {creandoNueva ? (
        <AltaEnLinea
          id="nueva-categoria"
          etiqueta="Nombre de la nueva categoría"
          placeholder="Nombre de la categoría"
          textoDelBoton="Crear"
          textoMientras="Creando…"
          ocupado={creando}
          alAgregar={(nombre) => usar(nombre, (categoria) => props.alCambiar(categoria.id))}
        />
      ) : (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="w-fit"
          onClick={() => setCreandoNueva(true)}
        >
          <Plus aria-hidden="true" />
          Nueva categoría
        </Button>
      )}
    </div>
  )
}
