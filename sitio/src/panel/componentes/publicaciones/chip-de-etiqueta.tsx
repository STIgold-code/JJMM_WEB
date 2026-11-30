import { cn } from 'cn'
import type { ReactNode } from 'react'

import type { ColorDeEtiqueta } from '../../dominio/taxonomias'

// Colores de la maqueta para el chip de cada color de etiqueta (los mismos pares con contraste AA
// que usa el sitio).
const COLORES: Readonly<Record<ColorDeEtiqueta, string>> = {
  azul: 'border-[#b6cfea] bg-[#e3eefa] text-[#164e86]',
  verde: 'border-listo-borde bg-listo-fondo text-listo',
  rojo: 'border-error-borde bg-error-fondo text-error',
  amarillo: 'border-pendiente-borde bg-pendiente-fondo text-[#7a4300]',
  morado: 'border-en-curso-borde bg-en-curso-fondo text-en-curso',
  gris: 'border-border bg-muted text-[#3d4b5e]',
}

interface Props {
  color: ColorDeEtiqueta
  children: ReactNode
  className?: string
}

export function ChipDeEtiqueta({ color, children, className }: Props) {
  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-1 rounded-full border px-[0.6rem] py-[0.1rem] text-xs font-semibold [overflow-wrap:anywhere]',
        COLORES[color],
        className,
      )}
    >
      {children}
    </span>
  )
}
