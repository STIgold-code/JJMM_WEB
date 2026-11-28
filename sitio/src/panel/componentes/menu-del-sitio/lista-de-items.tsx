'use client'

import type { AnclaDelInicio } from '../../dominio/anclas-del-inicio'
import { destinoRoto, type ItemDelFormulario } from '../../dominio/menu-del-sitio'
import {
  ERROR_DE_SECCION_INEXISTENTE,
  type ErroresDelItem,
} from '../../dominio/validacion-del-menu-del-sitio'
import { useArrastre } from '../comunes/use-arrastre'
import type { CambiosDelMenu } from './use-edicion-del-menu'
import { FilaDeItem } from './fila-de-item'

interface Props {
  items: ItemDelFormulario[]
  anclas: readonly AnclaDelInicio[]
  // Los errores del servidor, por posición.
  errores: Record<number, ErroresDelItem> | undefined
  cambios: CambiosDelMenu
  alEditar: (item: ItemDelFormulario) => void
  alQuitar: (item: ItemDelFormulario) => void
}

// Lo que hay que corregir en un ítem: un ancla que ya no existe en el inicio (aunque el servidor
// todavía no lo haya dicho) y lo que rechazó el servidor.
function erroresDe(item: ItemDelFormulario, anclas: Props['anclas'], delServidor?: ErroresDelItem) {
  const roto = destinoRoto(item, anclas) ? [ERROR_DE_SECCION_INEXISTENTE] : []
  const servidor = Object.values(delServidor ?? {}).filter((e): e is string => Boolean(e))
  return [...new Set([...roto, ...servidor])]
}

// Los ítems del menú en su orden, con asa (ratón) y flechas (teclado y pantallas táctiles).
export function ListaDeItems({ items, anclas, errores, cambios, alEditar, alQuitar }: Props) {
  const { propsDeFila, propsDeAsa } = useArrastre((desde, hacia) => cambios.mover(desde, hacia))
  return (
    <ol aria-labelledby="titulo-items">
      {items.map((item, indice) => (
        <FilaDeItem
          key={item.clave}
          item={item}
          indice={indice}
          total={items.length}
          errores={erroresDe(item, anclas, errores?.[indice])}
          alMover={cambios.mover}
          alEditar={() => alEditar(item)}
          alQuitar={() => alQuitar(item)}
          propsDeFila={propsDeFila(indice)}
          propsDeAsa={propsDeAsa(indice)}
        />
      ))}
    </ol>
  )
}
