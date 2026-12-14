import type { Cifra } from '../../dominio/cifras'
import { IconoDelPanel } from '../iconos/icono-del-panel'
import { TarjetaDelPanel } from './tarjeta-del-panel'

// «Lo que publica hoy el sitio»: las líneas entre celdas son el fondo que asoma por el `gap`.
// Filas flexibles: cada celda crece hasta llenar su fila, así ninguna fila deja un hueco gris
// aunque la cantidad de cifras cambie según lo que la cuenta puede leer.
export function CifrasDelSitio({ cifras }: { cifras: Cifra[] }) {
  if (cifras.length === 0) return null
  return (
    <TarjetaDelPanel idDelTitulo="titulo-cifras" titulo="Lo que publica hoy el sitio">
      <ul className="flex flex-wrap gap-px overflow-hidden rounded-b-lg bg-border">
        {cifras.map((cifra) => (
          <li
            key={cifra.clave}
            className="flex min-w-[9.5rem] flex-1 items-center gap-3 bg-card px-4 py-[0.85rem] sm:px-5 sm:py-4"
          >
            <span className="grid size-9 flex-none place-items-center rounded-md bg-accent text-primary">
              <IconoDelPanel nombre={cifra.icono} />
            </span>
            <a href={cifra.href} className="group grid leading-[1.25] text-foreground no-underline">
              <strong className="text-xl font-bold">{cifra.cantidad}</strong>
              <span className="text-[0.8125rem] text-muted-foreground group-hover:text-primary group-hover:underline">
                {cifra.etiqueta}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </TarjetaDelPanel>
  )
}
