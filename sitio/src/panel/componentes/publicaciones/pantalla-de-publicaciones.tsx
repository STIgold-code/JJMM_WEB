import { Newspaper, Plus, Tags } from 'lucide-react'
import Link from 'next/link'

import type { DatosDePublicaciones } from '../../aplicacion/consultar-publicaciones'
import {
  type ConsultaDePublicaciones,
  RUTA_DE_CATEGORIAS_Y_ETIQUETAS,
  RUTA_DE_NUEVA_PUBLICACION,
  textoDeListaSinPublicaciones,
} from '../../dominio/publicaciones'
import type { TextosDePaginaGuardados } from '../../dominio/textos-de-pagina'
import { EstadoVacio } from '../comunes/estado-vacio'
import { BotonDeTextosDePagina } from '../textos-de-pagina/boton-de-textos-de-pagina'
import { Button } from '../ui/button'
import { HerramientasDePublicaciones } from './herramientas-de-publicaciones'
import { PieDePublicaciones } from './pie-de-publicaciones'
import { TablaDePublicaciones } from './tabla-de-publicaciones'

interface Props {
  consulta: ConsultaDePublicaciones
  datos: DatosDePublicaciones
  textosDelBlog: TextosDePaginaGuardados
  puedeEliminar: boolean
}

function Cabecera({ textosDelBlog }: Pick<Props, 'textosDelBlog'>) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="grid gap-1">
        <h1 className="font-marca text-[1.75rem] leading-[1.15] font-medium tracking-[0.005em] text-balance max-sm:text-2xl">
          Publicaciones
        </h1>
        <p className="max-w-[60ch] text-muted-foreground">
          Los artículos del blog. Un borrador solo lo ve el equipo; se muestra en el sitio cuando lo
          publicas.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <BotonDeTextosDePagina guardados={textosDelBlog} />
        <Button asChild variant="outline" className="bg-card">
          <Link href={RUTA_DE_CATEGORIAS_Y_ETIQUETAS}>
            <Tags aria-hidden="true" />
            Categorías y etiquetas
          </Link>
        </Button>
        <Button asChild className="hover:bg-primary-hover">
          <Link href={RUTA_DE_NUEVA_PUBLICACION}>
            <Plus aria-hidden="true" />
            Nueva publicación
          </Link>
        </Button>
      </div>
    </div>
  )
}

function Listado({ consulta, datos, puedeEliminar }: Omit<Props, 'textosDelBlog'>) {
  return (
    <section
      aria-label="Lista de publicaciones"
      className="rounded-lg border bg-card text-card-foreground shadow-sm"
    >
      <HerramientasDePublicaciones
        filtros={datos.filtros}
        filtro={consulta.filtro}
        busqueda={consulta.busqueda}
      />
      <TablaDePublicaciones
        filas={datos.filas}
        puedeEliminar={puedeEliminar}
        textoVacio={textoDeListaSinPublicaciones(consulta.filtro, consulta.busqueda)}
      />
      <PieDePublicaciones
        paginacion={datos.paginacion}
        consulta={{ ...consulta, pagina: datos.paginacion.pagina }}
      />
    </section>
  )
}

function SinPublicaciones() {
  return (
    <section aria-label="Lista de publicaciones" className="rounded-lg border bg-card shadow-sm">
      <EstadoVacio
        Icono={Newspaper}
        titulo="El blog todavía no tiene publicaciones"
        texto="Aquí aparecerán los artículos del blog con su imagen, su categoría y si están publicados o en borrador. Empieza con un borrador: nadie lo ve hasta que lo publiques."
      >
        <Button asChild className="mt-2 hover:bg-primary-hover">
          <Link href={RUTA_DE_NUEVA_PUBLICACION}>
            <Plus aria-hidden="true" />
            Escribir la primera publicación
          </Link>
        </Button>
      </EstadoVacio>
    </section>
  )
}

// Pantalla «Publicaciones» (presentación): cabecera con los textos de /blog, categorías y la nueva
// publicación; el listado con filtros por estado, buscador y páginas, o el estado vacío real.
export function PantallaDePublicaciones(props: Props) {
  return (
    <>
      <Cabecera textosDelBlog={props.textosDelBlog} />
      {props.datos.hayPublicaciones ? <Listado {...props} /> : <SinPublicaciones />}
    </>
  )
}
