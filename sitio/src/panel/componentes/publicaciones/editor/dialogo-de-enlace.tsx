'use client'

import { type FormEvent, useState } from 'react'

import { errorDeEnlace } from '@/modulos/blog/dominio/enlaces-del-contenido'
import { Campo } from '../../comunes/campo'
import { Button } from '../../ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../ui/dialog'

interface Props {
  // `null`: cerrado. Si no, la dirección actual (vacía para un enlace nuevo).
  actual: string | null
  alAceptar: (url: string) => void
  alQuitar: () => void
  alCerrar: () => void
}

function Formulario({ actual, alAceptar, alQuitar, alCerrar }: Props & { actual: string }) {
  const [url, setUrl] = useState(actual)
  const [error, setError] = useState<string | null>(null)
  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    // El envío de un formulario dentro de un portal sube hasta el formulario de la página.
    evento.stopPropagation()
    const encontrado = errorDeEnlace(url)
    setError(encontrado)
    if (!encontrado) alAceptar(url.trim())
  }
  return (
    <form noValidate onSubmit={enviar} className="grid gap-4">
      <Campo
        id="enlace-url"
        etiqueta="Dirección"
        value={url}
        onChange={(evento) => setUrl(evento.target.value)}
        placeholder="https://www.sunat.gob.pe/"
        ayuda="Una página de otro sitio (https://…), una de este sitio (/guia), un correo (mailto:…) o un celular (tel:…). Las de otros sitios se abren en otra pestaña."
        error={error ?? undefined}
        inputMode="url"
      />
      <DialogFooter className="flex-wrap gap-2">
        {actual && (
          <Button type="button" variant="ghost" onClick={alQuitar} className="sm:mr-auto">
            Quitar enlace
          </Button>
        )}
        <Button type="button" variant="outline" className="bg-card" onClick={alCerrar}>
          Cancelar
        </Button>
        <Button type="submit" className="hover:bg-primary-hover">
          {actual ? 'Cambiar enlace' : 'Agregar enlace'}
        </Button>
      </DialogFooter>
    </form>
  )
}

// «Agregar enlace» de la maqueta: pide la dirección y la valida con la misma regla del servidor.
export function DialogoDeEnlace(props: Props) {
  const { actual, alCerrar } = props
  return (
    <Dialog open={actual !== null} onOpenChange={(abierto) => !abierto && alCerrar()}>
      <DialogContent className="bg-card sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{actual ? 'Editar enlace' : 'Agregar enlace'}</DialogTitle>
          <DialogDescription>El enlace se pone en el texto que seleccionaste.</DialogDescription>
        </DialogHeader>
        {actual !== null && <Formulario {...props} actual={actual} />}
      </DialogContent>
    </Dialog>
  )
}
