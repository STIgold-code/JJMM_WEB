import { Eye, ExternalLink } from 'lucide-react'

import type { AnclaDelInicio } from '../../dominio/anclas-del-inicio'
import {
  type DatosDelMenuDelSitio,
  destinoRoto,
  type ItemDelFormulario,
} from '../../dominio/menu-del-sitio'
import { LogoDeVistaPrevia } from '../comunes/logo-de-vista-previa'

interface Props {
  items: readonly ItemDelFormulario[]
  anclas: readonly AnclaDelInicio[]
  marca: DatosDelMenuDelSitio['marca']
}

// Un ítem con logo se ve como el logo (la etiqueta queda para los lectores de pantalla); uno roto
// va tachado en rojo.
function Item({ item, roto }: { item: ItemDelFormulario; roto: boolean }) {
  return (
    <li
      className={`inline-flex items-center gap-1 font-semibold ${roto ? 'text-error line-through' : 'text-[#0f3354]'}`}
    >
      {item.imagen ? (
        <LogoDeVistaPrevia imagen={item.imagen} className="h-6 w-20" sizes="80px" />
      ) : (
        item.etiqueta
      )}
      {item.nuevaPestana && <ExternalLink aria-hidden="true" className="size-3" />}
    </li>
  )
}

// Vista previa de la cabecera del sitio con lo que se está editando: marca, sello y los enlaces en
// su orden. Es una versión del panel: la del sitio depende de su CSS.
export function VistaPreviaDelMenu({ items, anclas, marca }: Props) {
  return (
    <section aria-labelledby="titulo-vista" className="overflow-hidden rounded-lg border bg-card">
      <div className="flex items-center justify-between gap-2 border-b bg-muted px-[0.9rem] py-[0.55rem] text-[0.8125rem] font-semibold text-muted-foreground">
        <h2 id="titulo-vista">Vista previa: cabecera del sitio</h2>
        <Eye aria-hidden="true" className="size-4 shrink-0" />
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 bg-white px-4 py-4 text-[0.8125rem]">
        <div className="flex items-center gap-3">
          {marca.logo ? (
            <LogoDeVistaPrevia imagen={marca.logo} className="h-10 w-36" sizes="144px" />
          ) : (
            <strong className="font-marca text-base text-[#0f3354]">{marca.nombre}</strong>
          )}
          <LogoDeVistaPrevia imagen={marca.sello} className="h-9 w-20" sizes="80px" />
        </div>
        {items.length > 0 ? (
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-2" aria-label="Enlaces del menú">
            {items.map((item) => (
              <Item key={item.clave} item={item} roto={destinoRoto(item, anclas)} />
            ))}
          </ul>
        ) : (
          <p className="text-[#4b5b6d]">Sin enlaces: la cabecera solo muestra la marca.</p>
        )}
      </div>
    </section>
  )
}
