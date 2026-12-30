import type { ReactNode } from 'react'

import type { NombreDeIcono } from '@/compartido/componentes/iconos/icono'

import {
  abreOtraPestana,
  destinoParaCompartir,
  type PaginaParaCompartir,
  type RedParaCompartir,
} from '@/compartido/dominio/destinos-para-compartir'

interface Presentacion {
  icono: NombreDeIcono
  nombre: string
  // Nombre accesible del botón que solo muestra el ícono.
  accion: string
}

export const PRESENTACION_PARA_COMPARTIR: Record<RedParaCompartir, Presentacion> = {
  whatsapp: { icono: 'whatsapp', nombre: 'WhatsApp', accion: 'Compartir por WhatsApp' },
  facebook: { icono: 'facebook', nombre: 'Facebook', accion: 'Compartir en Facebook' },
  x: { icono: 'x', nombre: 'X', accion: 'Compartir en X' },
  linkedin: { icono: 'linkedin', nombre: 'LinkedIn', accion: 'Compartir en LinkedIn' },
  correo: { icono: 'correo', nombre: 'Correo', accion: 'Enviar por correo' },
}

interface PropsEnlaceParaCompartir {
  red: RedParaCompartir
  publicacion: PaginaParaCompartir
  className: string | undefined
  children: ReactNode
}

// Enlace a la ventana de compartir de una red. Los que abren otra pestaña lo anuncian con texto
// oculto, igual que los enlaces del contenido.
export function EnlaceParaCompartir(props: PropsEnlaceParaCompartir) {
  const { red, publicacion, className, children } = props
  const enOtraPestana = abreOtraPestana(red)
  return (
    <a
      className={className}
      href={destinoParaCompartir(red, publicacion)}
      data-red={red}
      data-nombre={PRESENTACION_PARA_COMPARTIR[red].nombre}
      {...(enOtraPestana ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
      {enOtraPestana ? <span className="oculto"> (se abre en una pestaña nueva)</span> : null}
    </a>
  )
}
