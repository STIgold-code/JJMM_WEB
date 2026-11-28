'use client'

import { Plus, Trash2 } from 'lucide-react'

import { BotonesDeOrden } from '../comunes/controles-de-orden'
import { Button } from '../ui/button'

interface Props {
  // «la cifra 2», «la opción 1».
  nombre: string
  indice: number
  total: number
  alMover: (desde: number, hacia: number, paso: -1 | 1) => void
  alQuitar: () => void
  // Una lista que no puede quedar vacía no deja quitar la última fila.
  puedeQuitar?: boolean
  className?: string
}

// Subir, bajar y quitar una fila de una lista editable de la sección (cifras, opciones).
export function AccionesDeFila({ nombre, puedeQuitar = true, ...props }: Props) {
  return (
    <div className={props.className ?? 'flex items-center gap-1 max-sm:w-full max-sm:justify-end'}>
      <BotonesDeOrden
        nombre={nombre}
        indice={props.indice}
        total={props.total}
        alMover={props.alMover}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        disabled={!puedeQuitar}
        aria-label={`Quitar ${nombre}`}
        onClick={props.alQuitar}
      >
        <Trash2 aria-hidden="true" />
      </Button>
    </div>
  )
}

interface PropsDeAgregar {
  id: string
  texto: string
  lleno: boolean
  alPulsar: () => void
}

// «Agregar cifra», «Agregar opción»: deshabilitado al llegar al tope de la lista.
export function BotonAgregar({ id, texto, lleno, alPulsar }: PropsDeAgregar) {
  return (
    <Button
      id={id}
      type="button"
      variant="outline"
      size="sm"
      className="bg-card"
      disabled={lleno}
      onClick={alPulsar}
    >
      <Plus aria-hidden="true" />
      {texto}
    </Button>
  )
}
