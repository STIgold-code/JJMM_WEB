'use client'

import type { ComponentProps } from 'react'

import { TarjetaDelPanel } from '../inicio/tarjeta-del-panel'
import { ListaDeItems } from './lista-de-items'

type Props = ComponentProps<typeof ListaDeItems>

// «Ítems»: la lista del menú en su orden (o qué aparece aquí si está vacía) y cuántos son.
export function TarjetaDeItems(props: Props) {
  const total = props.items.length
  return (
    <TarjetaDelPanel
      idDelTitulo="titulo-items"
      titulo="Ítems"
      bajada="Arrastra o usa las flechas para cambiar el orden. Nada se publica hasta que guardes."
    >
      {total > 0 ? (
        <ListaDeItems {...props} />
      ) : (
        <p className="px-5 py-5 text-sm text-muted-foreground">
          Aquí aparecen los enlaces de la cabecera, en su orden. Agrega el primero con «Nuevo ítem».
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t px-4 py-3 text-[0.8125rem] text-muted-foreground">
        <span>{`${total} ${total === 1 ? 'ítem' : 'ítems'}`}</span>
        <span>Las secciones del inicio se eligen de una lista, así el enlace no se rompe.</span>
      </div>
    </TarjetaDelPanel>
  )
}
