import Image from 'next/image'

import { MARCA_SIN_IMAGEN } from '../dominio/presentacion-del-listado'
import estilos from './imagen-sin-portada.module.css'

interface PropsImagenSinPortada {
  // Bordes o márgenes que pone quien la usa (tarjeta o similares).
  clase?: string
}

// Lugar de la imagen de una publicación que no tiene: un bloque teñido con la marca del estudio,
// con la misma proporción que las imágenes reales, así las filas quedan parejas. Decorativo.
// `unoptimized`: es un PNG chico de `public/` e `images.localPatterns` solo admite los medios.
export function ImagenSinPortada({ clase }: PropsImagenSinPortada) {
  return (
    <span className={clase ? `${estilos.sinPortada} ${clase}` : estilos.sinPortada}>
      <Image
        src={MARCA_SIN_IMAGEN.src}
        alt=""
        width={MARCA_SIN_IMAGEN.ancho}
        height={MARCA_SIN_IMAGEN.alto}
        unoptimized
      />
    </span>
  )
}
