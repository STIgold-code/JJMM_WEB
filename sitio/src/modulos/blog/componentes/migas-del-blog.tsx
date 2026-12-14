import Link from 'next/link'

import type { MigaVisible } from '../dominio/migas-del-blog'
import estilos from './migas-del-blog.module.css'

interface PropsMigasDelBlog {
  migas: readonly MigaVisible[]
}

// Migas visibles sobre el título («Blog › Categoría»). La página actual va sin enlace y con
// `aria-current`; el separador lo pone el CSS y no se lee.
export function MigasDelBlog({ migas }: PropsMigasDelBlog) {
  return (
    <nav className={estilos.migas} aria-label="Ruta de navegación">
      <ol>
        {migas.map(({ nombre, ruta }) => (
          <li key={`${ruta ?? 'actual'}-${nombre}`}>
            {ruta ? <Link href={ruta}>{nombre}</Link> : <span aria-current="page">{nombre}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}
