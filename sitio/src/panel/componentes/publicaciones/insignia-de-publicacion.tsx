import { type EstadoDePublicacion, TEXTOS_DEL_ESTADO } from '../../dominio/estado-de-publicacion'
import { Insignia } from '../comunes/insignia'

// «Borrador», «Publicada» o «Publicada, con cambios en borrador», con su color fijo.
export function InsigniaDePublicacion({ estado }: { estado: EstadoDePublicacion }) {
  const { insignia, tono } = TEXTOS_DEL_ESTADO[estado]
  return <Insignia tono={tono} texto={insignia} />
}
