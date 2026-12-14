import { propsDeRevelado } from '@/compartido/componentes/revelado/props-de-revelado'

import type { ContextoDeListado } from '../dominio/presentacion-del-listado'
import type { ResumenDePublicacion } from '../dominio/publicacion'
import { EstadoVacioDelBlog, type VacioDelBlog } from './estado-vacio-del-blog'
import estilos from './listado-del-blog.module.css'
import { TarjetaDePublicacion } from './tarjeta-de-publicacion'

interface PropsListaDePublicaciones {
  publicaciones: readonly ResumenDePublicacion[]
  contexto: ContextoDeListado
  // Lo que se muestra cuando no hay publicaciones.
  vacio: VacioDelBlog
}

// Escalona la entrada por columna (tres por fila en escritorio).
const retrasoDe = (indice: number): number => (indice % 3) * 0.15

export function ListaDePublicaciones({
  publicaciones,
  contexto,
  vacio,
}: PropsListaDePublicaciones) {
  if (publicaciones.length === 0) return <EstadoVacioDelBlog {...vacio} />
  return (
    <ul className={estilos.rejilla}>
      {publicaciones.map((publicacion, indice) => (
        <li key={publicacion.slug} {...propsDeRevelado({ retraso: retrasoDe(indice) })}>
          <TarjetaDePublicacion
            publicacion={publicacion}
            contexto={contexto}
            destacada={indice === 0}
          />
        </li>
      ))}
    </ul>
  )
}
