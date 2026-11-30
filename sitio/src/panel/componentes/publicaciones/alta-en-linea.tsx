'use client'

import { useState } from 'react'

import { Button } from '../ui/button'
import { Input } from '../ui/input'

interface Props {
  id: string
  // Nombre accesible del campo (la maqueta no muestra etiqueta visible).
  etiqueta: string
  placeholder: string
  textoDelBoton: string
  textoMientras: string
  ocupado: boolean
  deshabilitado?: boolean
  // Sugerencias del campo (por ejemplo, las etiquetas que existen).
  sugerencias?: readonly string[]
  describe?: string
  alAgregar: (nombre: string) => void
}

type PropsDelCampo = Pick<
  Props,
  'id' | 'etiqueta' | 'placeholder' | 'deshabilitado' | 'describe'
> & {
  valor: string
  conSugerencias: boolean
  alCambiar: (valor: string) => void
  alPulsarEnter: () => void
}

function CampoDelNombre({
  id,
  valor,
  conSugerencias,
  alCambiar,
  alPulsarEnter,
  ...campo
}: PropsDelCampo) {
  return (
    <>
      <label htmlFor={id} className="sr-only">
        {campo.etiqueta}
      </label>
      <Input
        id={id}
        list={conSugerencias ? `${id}-sugerencias` : undefined}
        value={valor}
        disabled={campo.deshabilitado}
        onChange={(evento) => alCambiar(evento.target.value)}
        onKeyDown={(evento) => {
          if (evento.key !== 'Enter') return
          evento.preventDefault()
          alPulsarEnter()
        }}
        placeholder={campo.placeholder}
        aria-describedby={campo.describe}
        className="h-8 bg-card"
      />
    </>
  )
}

// Campo y botón para elegir por nombre o crear una categoría o etiqueta sin salir de la
// publicación. Enter agrega (y nunca envía el formulario de la página).
export function AltaEnLinea(props: Props) {
  const { id, sugerencias = [], ocupado, deshabilitado = false } = props
  const [nombre, setNombre] = useState('')
  const agregar = () => {
    props.alAgregar(nombre)
    setNombre('')
  }
  return (
    <div className="flex gap-2">
      <CampoDelNombre
        {...props}
        valor={nombre}
        conSugerencias={sugerencias.length > 0}
        alCambiar={setNombre}
        alPulsarEnter={agregar}
      />
      {sugerencias.length > 0 && (
        <datalist id={`${id}-sugerencias`}>
          {sugerencias.map((sugerencia) => (
            <option key={sugerencia} value={sugerencia} />
          ))}
        </datalist>
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="bg-card"
        disabled={ocupado || deshabilitado}
        onClick={agregar}
      >
        {ocupado ? props.textoMientras : props.textoDelBoton}
      </Button>
    </div>
  )
}
