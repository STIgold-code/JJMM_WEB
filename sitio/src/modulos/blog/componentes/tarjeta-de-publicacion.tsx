import Image from 'next/image'
import Link from 'next/link'

import {
  clasificacionDeLaTarjeta,
  type ContextoDeListado,
} from '../dominio/presentacion-del-listado'
import type { ResumenDePublicacion } from '../dominio/publicacion'
import { rutaDeCategoria, rutaDePublicacion } from '../dominio/rutas-del-blog'
import { EtiquetasDePublicacion } from './etiquetas-de-publicacion'
import { FechaDePublicacion } from './fecha-de-publicacion'
import { ImagenSinPortada } from './imagen-sin-portada'
import estilos from './tarjeta-de-publicacion.module.css'

interface PropsTarjetaDePublicacion {
  publicacion: ResumenDePublicacion
  // Listado donde aparece: en una categoría o etiqueta no se repite lo que ya es el título.
  contexto?: ContextoDeListado
  // La primera tarjeta del listado suele ser el LCP: su imagen se carga de inmediato.
  destacada?: boolean
}

const TAMANOS_DE_IMAGEN = '(min-width: 64rem) 23rem, (min-width: 40rem) 45vw, 100vw'
const TODAS: ContextoDeListado = { tipo: 'todas' }

// La imagen de la publicación o, sin ella, el bloque con la marca (misma proporción).
function Portada({
  imagen,
  destacada,
}: Pick<ResumenDePublicacion, 'imagen'> & { destacada: boolean }) {
  if (!imagen) return <ImagenSinPortada clase={estilos.portada} />
  return (
    <Image
      className={estilos.portada}
      src={imagen.url}
      alt={imagen.alt}
      width={imagen.ancho}
      height={imagen.alto}
      sizes={TAMANOS_DE_IMAGEN}
      loading={destacada ? 'eager' : 'lazy'}
      fetchPriority={destacada ? 'high' : 'auto'}
    />
  )
}

// Tarjeta del listado. Toda la tarjeta abre la publicación: el enlace del título se estira sobre
// ella (un solo enlace, con el título como nombre). Categoría y etiquetas quedan encima y
// enlazan a sus listados.
export function TarjetaDePublicacion({
  publicacion,
  contexto = TODAS,
  destacada = false,
}: PropsTarjetaDePublicacion) {
  const { titulo, slug, extracto, imagen, fechaDePublicacion } = publicacion
  const { categoria, etiquetas } = clasificacionDeLaTarjeta(publicacion, contexto)
  return (
    <article className={estilos.tarjeta}>
      <Portada imagen={imagen} destacada={destacada} />
      <div className={estilos.cuerpo}>
        <p className={estilos.datos}>
          {categoria ? (
            <Link href={rutaDeCategoria(categoria.slug)}>{categoria.nombre}</Link>
          ) : null}
          <FechaDePublicacion valor={fechaDePublicacion} />
        </p>
        <h2 className={estilos.titulo}>
          <Link className={estilos.enlace} href={rutaDePublicacion(slug)}>
            {titulo}
          </Link>
        </h2>
        <p className={estilos.extracto}>{extracto}</p>
        {etiquetas.length > 0 ? (
          <div className={estilos.encima}>
            <EtiquetasDePublicacion etiquetas={etiquetas} />
          </div>
        ) : null}
      </div>
    </article>
  )
}
