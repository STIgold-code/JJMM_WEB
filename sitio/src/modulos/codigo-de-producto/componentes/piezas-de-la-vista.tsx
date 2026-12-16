import Link from 'next/link'

import type { NivelOfrecido as DatosDelNivel } from '../aplicacion/buscar-codigos'
import type { AvisoDeTermino as DatosDelAviso } from '../dominio/busqueda-con-termino'
import { rutaDeBusqueda, rutaDeNivel } from '../dominio/rutas'
import estilos from './vista.module.css'

// Id del título de la vista: la sección lo usa como nombre (`aria-labelledby`).
export const ID_DEL_TITULO_DE_LA_VISTA = 'titulo-vista'

export function BarraDeLaVista({ titulo, conteo }: { titulo: string; conteo: string }) {
  return (
    <div className={estilos.barra}>
      <h2 id={ID_DEL_TITULO_DE_LA_VISTA}>{titulo}</h2>
      <p className={estilos.conteo}>{conteo}</p>
    </div>
  )
}

// Equivalencia (S5): el catálogo registra lo escrito con otro término.
export function AvisoDeTermino({ aviso }: { aviso: DatosDelAviso }) {
  const { escrito, termino } = aviso
  if (aviso.tipo === 'reemplazo')
    return (
      <p className={estilos.equivale}>
        El catálogo no usa la palabra «{escrito}». Te mostramos <strong>«{termino}»</strong>, que es
        como lo registra.
      </p>
    )
  return (
    <p className={estilos.equivale}>
      ¿Buscabas <Link href={rutaDeBusqueda(termino)}>{termino}</Link>? Así registra el catálogo lo
      que solemos llamar «{escrito}».
    </p>
  )
}

// Un código o prefijo que nombra un nivel entero: se ofrece ir a él.
export function NivelOfrecido({ nivel }: { nivel: DatosDelNivel }) {
  return (
    <div className={estilos.recuadro}>
      <span className={estilos.cifra}>{nivel.codigo}</span>
      <p>
        <strong>{nivel.nombre}</strong>
      </p>
      <Link href={rutaDeNivel(nivel.clave)}>Ver todo lo que contiene</Link>
    </div>
  )
}
