'use client'

import { Eye } from 'lucide-react'

import type { EstadoDePublicacion } from '../../dominio/estado-de-publicacion'
import { TEXTOS_DEL_ESTADO } from '../../dominio/estado-de-publicacion'
import { Campo } from '../comunes/campo'
import { Button } from '../ui/button'
import { InsigniaDePublicacion } from './insignia-de-publicacion'

interface Props {
  estado: EstadoDePublicacion
  fecha: string
  error?: string
  alCambiarFecha: (fecha: string) => void
  alVerVistaPrevia: () => void
}

// Tarjeta «Estado» del lateral: si está en borrador o en el blog (y qué significa), la fecha que
// ven los lectores y la vista previa.
export function EstadoDeLaPublicacion({
  estado,
  fecha,
  error,
  alCambiarFecha,
  alVerVistaPrevia,
}: Props) {
  return (
    <section
      aria-labelledby="titulo-estado"
      className="grid gap-3 rounded-lg border bg-card p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="titulo-estado" className="text-[1.0625rem] leading-[1.35] font-[650]">
          Estado
        </h2>
        <InsigniaDePublicacion estado={estado} />
      </div>
      <p aria-live="polite" className="text-[0.8125rem] text-muted-foreground">
        {TEXTOS_DEL_ESTADO[estado].explicacion}
      </p>
      <Campo
        id="pub-fecha"
        etiqueta="Fecha de publicación"
        type="datetime-local"
        value={fecha}
        onChange={(evento) => alCambiarFecha(evento.target.value)}
        ayuda="Hora de Lima. La que ven los lectores; el blog ordena de la más reciente a la más antigua."
        error={error}
      />
      <Button type="button" variant="outline" className="bg-card" onClick={alVerVistaPrevia}>
        <Eye aria-hidden="true" />
        Vista previa
      </Button>
    </section>
  )
}
