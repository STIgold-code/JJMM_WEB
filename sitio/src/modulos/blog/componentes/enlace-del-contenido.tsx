import type { ReactNode } from 'react'

import { AVISO_DE_PESTANA_NUEVA } from '../dominio/enlaces-del-contenido'

interface PropsEnlaceDelContenido {
  href: string
  // `newTab` del enlace: solo lo llevan los enlaces a otros sitios.
  nuevaPestana: boolean
  children: ReactNode
}

// Enlace del contenido de una publicación. El que abre otra pestaña lo anuncia con texto oculto.
export function EnlaceDelContenido({ href, nuevaPestana, children }: PropsEnlaceDelContenido) {
  if (!nuevaPestana) return <a href={href}>{children}</a>
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="oculto">{AVISO_DE_PESTANA_NUEVA}</span>
    </a>
  )
}
