import { ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'

import type { Paginacion } from '../../dominio/lista-de-mensajes'
import { type ConsultaDePublicaciones, rutaDePublicaciones } from '../../dominio/publicaciones'
import { Button } from '../ui/button'

interface Props {
  paginacion: Paginacion
  consulta: ConsultaDePublicaciones
}

function EnlaceDePagina(props: {
  consulta: ConsultaDePublicaciones
  pagina: number
  siguiente: boolean
}) {
  const { consulta, pagina, siguiente } = props
  return (
    <Button asChild variant="outline" size="sm" className="bg-card">
      <Link href={rutaDePublicaciones({ ...consulta, pagina })}>
        {!siguiente && <ChevronLeft aria-hidden="true" />}
        {siguiente ? 'Siguientes' : 'Anteriores'}
        {siguiente && <ChevronRight aria-hidden="true" />}
      </Link>
    </Button>
  )
}

// Pie del listado: cuántas se ven de cuántas, el orden y los enlaces entre páginas.
export function PieDePublicaciones({ paginacion, consulta }: Props) {
  const { desde, hasta, total, anterior, siguiente } = paginacion
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-[0.8125rem] text-muted-foreground">
      <span>{total === 0 ? 'Sin resultados' : `Mostrando ${desde}–${hasta} de ${total}`}</span>
      {(anterior || siguiente) && (
        <nav aria-label="Páginas de publicaciones" className="flex gap-2">
          {anterior && <EnlaceDePagina consulta={consulta} pagina={anterior} siguiente={false} />}
          {siguiente && <EnlaceDePagina consulta={consulta} pagina={siguiente} siguiente />}
        </nav>
      )}
      <span>Las más recientes primero</span>
    </div>
  )
}
