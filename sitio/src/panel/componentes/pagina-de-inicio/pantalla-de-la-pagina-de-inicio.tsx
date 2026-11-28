import { PanelsTopLeft } from 'lucide-react'

import type { DatosDeLaPaginaDeInicio } from '../../aplicacion/consultar-pagina-de-inicio'
import type { TextosDePaginaGuardados } from '../../dominio/textos-de-pagina'
import { EstadoVacio } from '../comunes/estado-vacio'
import { BotonDeTextosDePagina } from '../textos-de-pagina/boton-de-textos-de-pagina'
import { ListaDeSecciones } from './lista-de-secciones'

function Cabecera() {
  return (
    <div className="mb-6 grid gap-1">
      <h1 className="font-marca text-[1.75rem] leading-[1.15] font-medium tracking-[0.005em] text-balance max-sm:text-2xl">
        Página de inicio
      </h1>
      <p className="max-w-[60ch] text-muted-foreground">
        Las secciones del inicio del sitio, de arriba hacia abajo. Cámbialas de orden o abre una
        para editar sus textos e imágenes.
      </p>
    </div>
  )
}

// Mientras «Publicaciones» no tenga su pantalla (donde la maqueta pone este botón), los textos
// de /blog se editan desde aquí, en una tarjeta que dice de qué página son.
function OtrasPaginas({ textosDelBlog }: { textosDelBlog: TextosDePaginaGuardados }) {
  return (
    <section
      aria-labelledby="titulo-otras-paginas"
      className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-card px-5 py-4 shadow-sm"
    >
      <div className="grid min-w-0 flex-1 basis-60 gap-0.5">
        <h2 id="titulo-otras-paginas" className="text-[1.0625rem] leading-[1.35] font-[650]">
          Página del blog (/blog)
        </h2>
        <p className="text-sm text-muted-foreground">
          Título, introducción y cómo aparece en Google la lista de publicaciones.
        </p>
      </div>
      <BotonDeTextosDePagina guardados={textosDelBlog} texto="Textos del blog" />
    </section>
  )
}

interface Props {
  datos: DatosDeLaPaginaDeInicio
  textosDelBlog: TextosDePaginaGuardados
}

// Pantalla «Página de inicio» (presentación): las secciones en su orden o, si la página nunca se
// guardó, un estado vacío que explica qué aparecerá aquí.
export function PantallaDeLaPaginaDeInicio({ datos, textosDelBlog }: Props) {
  return (
    <div className="max-w-[48rem]">
      <Cabecera />
      {datos.secciones.length > 0 ? (
        <ListaDeSecciones datos={datos} />
      ) : (
        <section
          aria-label="Secciones"
          className="rounded-lg border bg-card text-card-foreground shadow-sm"
        >
          <EstadoVacio
            Icono={PanelsTopLeft}
            titulo="La página de inicio aún no tiene secciones"
            texto="Aquí aparecerán las secciones del inicio del sitio (el carrusel de portadas, «Quiénes somos», los planes y las demás) en el orden en que se muestran, para ordenarlas y editarlas."
          />
        </section>
      )}
      <OtrasPaginas textosDelBlog={textosDelBlog} />
    </div>
  )
}
