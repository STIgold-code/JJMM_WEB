'use client'

import type { LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'

import { Button } from '../../ui/button'

type Props = ComponentProps<typeof Button> & { Icono: LucideIcon; etiqueta: string }

// Botón de la barra de formato: solo ícono, con nombre accesible, estado presionado y su atajo en el
// título. No le quita el foco al texto al pulsarlo con el mouse, así la selección sigue donde
// estaba; con el teclado se llega con Tab, como al resto de los controles.
export function BotonDeFormato({ Icono, etiqueta, title, ...boton }: Props) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={etiqueta}
      title={title ?? etiqueta}
      onMouseDown={(evento) => evento.preventDefault()}
      className="aria-pressed:bg-accent aria-pressed:text-accent-foreground aria-pressed:shadow-[inset_0_0_0_1px_#bccbdc]"
      {...boton}
    >
      <Icono aria-hidden="true" />
    </Button>
  )
}

export const Separador = () => <span aria-hidden="true" className="mx-1 h-6 w-px bg-border" />
