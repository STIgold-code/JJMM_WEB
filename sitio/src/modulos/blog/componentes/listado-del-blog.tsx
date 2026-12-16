import type { ReactNode } from 'react'

import type { ListadoDePublicaciones } from '../aplicacion/listar-publicaciones'
import { type MigaVisible, textoDeCantidad } from '../dominio/migas-del-blog'
import type { ContextoDeListado } from '../dominio/presentacion-del-listado'
import type { VacioDelBlog } from './estado-vacio-del-blog'
import { ListaDePublicaciones } from './lista-de-publicaciones'
import estilos from './listado-del-blog.module.css'
import { MigasDelBlog } from './migas-del-blog'
import { PaginacionDelBlog } from './paginacion-del-blog'

interface PropsListadoDelBlog {
  titulo: string
  // Migas sobre el título («Blog › Nombre») en /blog/categoria/<slug> y /blog/etiqueta/<slug>.
  migas?: readonly MigaVisible[]
  introduccion: string | null
  // Pieza destacada entre el encabezado y las tarjetas; la pone la ruta (en /blog, las herramientas).
  destacado?: ReactNode
  vacio: VacioDelBlog
  listado: ListadoDePublicaciones
  contexto: ContextoDeListado
  rutaBase: string
}

type PropsDelEncabezado = Pick<PropsListadoDelBlog, 'titulo' | 'migas' | 'introduccion'> & {
  // Línea bajo el título con cuántas publicaciones hay (solo en categorías y etiquetas).
  cantidad: string | null
}

function Encabezado({ titulo, migas, introduccion, cantidad }: PropsDelEncabezado) {
  return (
    <header className={estilos.encabezado}>
      {migas ? <MigasDelBlog migas={migas} /> : null}
      <h1 id="titulo-del-listado">{titulo}</h1>
      {cantidad ? <p className={estilos.cantidad}>{cantidad}</p> : null}
      {introduccion ? <p className={estilos.introduccion}>{introduccion}</p> : null}
    </header>
  )
}

// Página de listado: encabezado, tarjetas y paginación. Sirve a /blog, categoría y etiqueta.
export function ListadoDelBlog(props: PropsListadoDelBlog) {
  const { listado, contexto, vacio, rutaBase } = props
  const sinPublicaciones = listado.publicaciones.length === 0
  const clase = sinPublicaciones
    ? `${estilos.listado} ${estilos.sinPublicaciones}`
    : estilos.listado
  return (
    <section className={`${clase} contenedor`} aria-labelledby="titulo-del-listado">
      <Encabezado
        titulo={props.titulo}
        migas={props.migas}
        introduccion={props.introduccion}
        cantidad={contexto.tipo === 'todas' ? null : textoDeCantidad(listado.total)}
      />
      {props.destacado}
      <ListaDePublicaciones
        publicaciones={listado.publicaciones}
        contexto={contexto}
        vacio={vacio}
      />
      <PaginacionDelBlog paginacion={listado.paginacion} rutaBase={rutaBase} />
    </section>
  )
}
