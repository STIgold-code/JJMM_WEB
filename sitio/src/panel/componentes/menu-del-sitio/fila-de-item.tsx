'use client'

import { ExternalLink, FileText, GripVertical, PanelsTopLeft, Trash2 } from 'lucide-react'
import type { ComponentProps } from 'react'

import type { TipoDeDestino } from '@/compartido/dominio/destino-de-enlace'

import { detalleDelItem, type ItemDelFormulario } from '../../dominio/menu-del-sitio'
import { BotonesDeOrden } from '../comunes/controles-de-orden'
import { LogoDeVistaPrevia } from '../comunes/logo-de-vista-previa'
import { MensajeDeError } from '../comunes/mensaje-de-error'
import { Button } from '../ui/button'

export const idDeEditarItem = (clave: number) => `item-editar-${clave}`

const ICONOS: Readonly<Record<TipoDeDestino, typeof ExternalLink>> = {
  seccion: PanelsTopLeft,
  interna: FileText,
  externa: ExternalLink,
}

interface Props {
  item: ItemDelFormulario
  indice: number
  total: number
  // Lo que hay que corregir: el ancla que ya no existe y los errores del servidor.
  errores: string[]
  alMover: (desde: number, hacia: number, paso: -1 | 1) => void
  alEditar: () => void
  alQuitar: () => void
  propsDeFila: ComponentProps<'li'>
  propsDeAsa: ComponentProps<'span'>
}

function Nombre({ item, errores }: Pick<Props, 'item' | 'errores'>) {
  const Icono = ICONOS[item.tipo]
  return (
    <div className="flex min-w-0 flex-1 basis-60 items-center gap-3">
      {item.imagen ? (
        <LogoDeVistaPrevia
          imagen={item.imagen}
          className="h-9 w-16 rounded-md border bg-white"
          sizes="64px"
          centrado
        />
      ) : (
        <span className="grid size-9 shrink-0 place-items-center rounded-md bg-accent text-primary">
          <Icono aria-hidden="true" className="size-4" />
        </span>
      )}
      <div className="grid min-w-0 gap-[0.15rem] leading-[1.35]">
        <strong className="truncate font-[650]">{item.etiqueta}</strong>
        <span className="truncate text-[0.8125rem] text-muted-foreground">
          {detalleDelItem(item)}
        </span>
        {errores.map((error, posicion) => (
          <MensajeDeError
            key={posicion}
            id={`item-${item.clave}-error-${posicion}`}
            texto={error}
          />
        ))}
      </div>
    </div>
  )
}

// Fila de un ítem del menú (maqueta «Menú del sitio»): asa, posición, logo o ícono del tipo,
// etiqueta con a dónde lleva, lo que hay que corregir, flechas, «Editar» y quitar.
export function FilaDeItem(props: Props) {
  const { item, indice } = props
  return (
    <li
      data-fila={item.clave}
      className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b bg-card px-4 py-[0.7rem] last:border-b-0 data-arrastrada:opacity-50"
      {...props.propsDeFila}
    >
      <span
        title="Arrastra para cambiar el orden"
        className="grid size-7 shrink-0 cursor-grab place-items-center rounded-sm text-muted-foreground hover:bg-muted active:cursor-grabbing max-sm:hidden"
        {...props.propsDeAsa}
      >
        <GripVertical aria-hidden="true" className="size-4" />
      </span>
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">
        {indice + 1}
      </span>
      <Nombre item={item} errores={props.errores} />
      <Acciones {...props} />
    </li>
  )
}

function Acciones({ item, indice, total, alMover, alEditar, alQuitar }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-1 max-sm:w-full max-sm:justify-end">
      <BotonesDeOrden
        nombre={`«${item.etiqueta}»`}
        indice={indice}
        total={total}
        alMover={alMover}
      />
      <Button
        id={idDeEditarItem(item.clave)}
        type="button"
        variant="outline"
        size="sm"
        className="bg-card"
        aria-label={`Editar «${item.etiqueta}»`}
        onClick={alEditar}
      >
        Editar
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={`Quitar «${item.etiqueta}» del menú`}
        onClick={alQuitar}
      >
        <Trash2 aria-hidden="true" />
      </Button>
    </div>
  )
}
