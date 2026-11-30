import { APIError, type CollectionBeforeDeleteHook } from 'payload'

import { errorDeImagenEnUso } from '../dominio/usos-de-medios'
import { leerUsosDeImagenes } from './usos-de-medios-payload'

// Hook `beforeDelete` de `medios`: una imagen en uso no se borra, por ningún camino (panel,
// /motor, también su borrado masivo, que rechaza imagen por imagen, y la API). Las llaves
// foráneas a `medios` son ON DELETE SET NULL: sin esto, el borrado vaciaría en silencio campos
// obligatorios (el logotipo, una portada) y el sitio perdería esa pieza. Lee el inventario con la
// petición del borrado (`req`), dentro de su transacción y sin restricciones de acceso, así
// cuenta también lo que la cuenta que borra no puede leer. El panel comprueba antes por su lado
// para dar el aviso a tiempo, pero la autoridad es este hook.
//
// Límite: una petición que ponga la imagen en uso al mismo tiempo que otra la borra puede pasar
// (no hay candado entre colecciones); el inventario se vuelve a leer en cada borrado.
export class ImagenEnUsoError extends APIError {
  constructor(mensaje: string) {
    super(mensaje, 400, null, true)
    this.name = 'ImagenEnUsoError'
  }
}

export const impedirBorrarImagenEnUso: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const usos = await leerUsosDeImagenes({
    payload: req.payload,
    permisos: { overrideAccess: true, depth: 0, req },
  })
  const deEstaImagen = usos.filter((uso) => String(uso.medio) === String(id))
  if (deEstaImagen.length > 0) throw new ImagenEnUsoError(errorDeImagenEnUso(deEstaImagen))
}
