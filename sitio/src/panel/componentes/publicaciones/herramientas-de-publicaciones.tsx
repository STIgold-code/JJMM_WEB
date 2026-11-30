'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import {
  type FiltroDePublicaciones,
  type FiltroDePublicacionesConConteo,
  rutaDePublicaciones,
} from '../../dominio/publicaciones'
import { Buscador } from '../comunes/buscador'
import { FiltrosSegmentados } from '../comunes/filtros-segmentados'

interface Props {
  filtros: FiltroDePublicacionesConConteo[]
  filtro: FiltroDePublicaciones
  busqueda: string
}

const ESPERA_MS = 350

// Filtros por estado con conteo y buscador. Los dos viven en la URL (la lista se pagina en el
// servidor): elegir un filtro o escribir vuelve a la primera página.
export function HerramientasDePublicaciones({ filtros, filtro, busqueda }: Props) {
  const router = useRouter()
  const [texto, setTexto] = useState(busqueda)

  useEffect(() => {
    const limpio = texto.trim()
    if (limpio === busqueda) return
    const espera = setTimeout(
      () => router.replace(rutaDePublicaciones({ filtro, busqueda: limpio }), { scroll: false }),
      ESPERA_MS,
    )
    return () => clearTimeout(espera)
  }, [texto, busqueda, filtro, router])

  return (
    <div className="flex flex-wrap items-center gap-3 border-b px-4 py-[0.85rem]">
      <FiltrosSegmentados
        aria-label="Filtrar por estado"
        opciones={filtros}
        actual={filtro}
        alElegir={(valor) =>
          router.replace(rutaDePublicaciones({ filtro: valor, busqueda }), { scroll: false })
        }
      />
      <Buscador
        id="buscar-publicaciones"
        etiqueta="Buscar publicaciones"
        placeholder="Buscar por título o categoría"
        valor={texto}
        alCambiar={setTexto}
      />
    </div>
  )
}
