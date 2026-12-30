import Image from 'next/image'
import type { ReactNode } from 'react'

import { AvisoDeCopia } from '@/compartido/componentes/aviso-de-copia'
import {
  CompartirAlCierre,
  CompartirArriba,
} from '@/compartido/componentes/compartir/compartir-publicacion'
import type { Imagen } from '@/compartido/dominio/imagen'

import type { MigaVisible } from '../dominio/migas-del-blog'
import type { Etiqueta } from '../dominio/publicacion'
import estilos from './articulo-de-publicacion.module.css'
import { EtiquetasDePublicacion } from './etiquetas-de-publicacion'
import { FechaDePublicacion } from './fecha-de-publicacion'
import { MigasDelBlog } from './migas-del-blog'

interface PropsArticuloDePublicacion {
  titulo: string
  extracto: string
  imagen: Imagen | null
  // «Blog › Categoría» sobre el título (`migasDeLaPublicacion`): la vuelta al blog.
  migas: readonly MigaVisible[]
  etiquetas: readonly Etiqueta[]
  fechaDePublicacion: string
  // Dirección absoluta de la publicación: lo que se comparte.
  urlParaCompartir: string
  // Contenido enriquecido ya dibujado por la ruta.
  children: ReactNode
}

// Detalle de una publicación: migas, encabezado, imagen principal y contenido.
export function ArticuloDePublicacion(props: PropsArticuloDePublicacion) {
  const { titulo, extracto, imagen, migas, etiquetas, fechaDePublicacion, children } = props
  const paraCompartir = { titulo, url: props.urlParaCompartir }
  return (
    <article className={`${estilos.articulo} contenedor`}>
      <header className={estilos.encabezado}>
        <MigasDelBlog migas={migas} />
        <h1>{titulo}</h1>
        <p className={estilos.datos}>
          <FechaDePublicacion valor={fechaDePublicacion} />
        </p>
        <p className={estilos.extracto}>{extracto}</p>
        <EtiquetasDePublicacion etiquetas={etiquetas} />
      </header>
      <CompartirArriba publicacion={paraCompartir} />
      {imagen ? (
        <Image
          className={estilos.imagen}
          src={imagen.url}
          alt={imagen.alt}
          width={imagen.ancho}
          height={imagen.alto}
          sizes="(min-width: 52rem) 48rem, 100vw"
          loading="eager"
          fetchPriority="high"
        />
      ) : null}
      {/* Sin aparición al hacer scroll: el texto puede ser el LCP y se ve de inmediato. */}
      <div className={estilos.contenido}>{children}</div>
      <div className={estilos.compartir}>
        <CompartirAlCierre
          pagina={paraCompartir}
          titulo="¿Te sirvió esta publicación?"
          texto="Compártela con quien la necesite."
        />
      </div>
      <AvisoDeCopia />
    </article>
  )
}
