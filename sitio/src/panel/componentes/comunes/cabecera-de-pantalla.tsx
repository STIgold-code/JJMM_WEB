import type { ReactNode } from 'react'

interface Props {
  titulo: string
  bajada: string
  // A la derecha, por ejemplo «Nuevo ítem».
  accion?: ReactNode
}

// Cabecera de una pantalla del menú (sin «volver»): el título con la tipografía de la marca, qué se
// hace ahí y, si la hay, la acción principal a la derecha.
export function CabeceraDePantalla({ titulo, bajada, accion }: Props) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="grid gap-1">
        <h1 className="font-marca text-[1.75rem] leading-[1.15] font-medium tracking-[0.005em] text-balance max-sm:text-2xl">
          {titulo}
        </h1>
        <p className="max-w-[60ch] text-muted-foreground">{bajada}</p>
      </div>
      {accion}
    </div>
  )
}
