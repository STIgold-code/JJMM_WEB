'use client'

import { PenLine } from 'lucide-react'
import { useRef, useState } from 'react'

import type { TextosDePaginaGuardados } from '../../dominio/textos-de-pagina'
import { Button } from '../ui/button'
import { HojaDeTextosDePagina } from './hoja-de-textos-de-pagina'

interface Props {
  guardados: TextosDePaginaGuardados
  texto?: string
}

// «Textos de la página»: abre el panel lateral con los textos de /guia o /blog. El panel se monta
// al abrirlo (con lo guardado) y, al cerrarlo, el foco vuelve a este botón.
export function BotonDeTextosDePagina({ guardados, texto = 'Textos de la página' }: Props) {
  const [abierta, setAbierta] = useState(false)
  const boton = useRef<HTMLButtonElement>(null)
  const cerrar = () => {
    setAbierta(false)
    boton.current?.focus()
  }
  return (
    <>
      <Button
        ref={boton}
        type="button"
        variant="outline"
        className="bg-card"
        onClick={() => setAbierta(true)}
      >
        <PenLine aria-hidden="true" />
        {texto}
      </Button>
      {abierta && <HojaDeTextosDePagina guardados={guardados} alCerrar={cerrar} />}
    </>
  )
}
