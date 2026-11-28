import { cn } from 'cn'
import Image from 'next/image'

import type { ImagenElegida } from '../../dominio/selector-de-imagen'

interface Props {
  imagen: ImagenElegida | null
  // Tamaño de la caja; el logo se ve entero dentro de ella.
  className: string
  sizes: string
  // En una miniatura (por ejemplo, la fila de un ítem) va centrado; en la cabecera, a la izquierda.
  centrado?: boolean
}

// Logotipo dentro de una vista previa del sitio (marca, sello, logo de un ítem del menú).
// Decorativo: la vista previa ya dice qué se ve.
export function LogoDeVistaPrevia({ imagen, className, sizes, centrado = false }: Props) {
  if (!imagen) return null
  return (
    <span className={cn('relative block shrink-0', className)}>
      <Image
        src={imagen.url}
        alt=""
        fill
        sizes={sizes}
        className={centrado ? 'object-contain p-1' : 'object-contain object-left'}
      />
    </span>
  )
}
