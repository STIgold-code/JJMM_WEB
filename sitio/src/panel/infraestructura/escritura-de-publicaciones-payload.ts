import type { Publicacione } from '@/payload-types'

import type {
  EscrituraDePublicacion,
  RepositorioDeEscrituraDePublicaciones,
} from '../aplicacion/escritura-de-publicaciones'
import type { ModoDeGuardado, PublicacionValidada } from '../dominio/validacion-de-publicacion'
import { escribirDocumento } from './errores-de-payload'
import { leerParaGuardar } from './lectura-de-publicaciones-payload'
import { comprobarReferencias } from './referencias-de-publicaciones-payload'
import type { SesionDelPanel } from './sesion-del-panel'

const COLECCION = 'publicaciones'

// El contenido ya pasó `revisarContenido` (estado de Lexical con solo los nodos admitidos): tiene
// la forma del campo `richText`, que TypeScript no puede deducir de un objeto validado a mano.
const comoContenido = (contenido: Record<string, unknown>) =>
  contenido as unknown as Publicacione['contenido']

// Solo los campos que edita el panel. Un contenido `null` (no editable) y una categoría sin elegir
// no se escriben: Payload conserva lo guardado.
function campos(datos: PublicacionValidada) {
  return {
    titulo: datos.titulo,
    slug: datos.slug,
    extracto: datos.extracto,
    imagen: datos.imagen,
    etiquetas: datos.etiquetas,
    fechaDePublicacion: datos.fechaDePublicacion,
    seo: datos.seo,
    ...(datos.contenido ? { contenido: comoContenido(datos.contenido) } : {}),
    ...(datos.categoria === null ? {} : { categoria: datos.categoria }),
  }
}

const hecho = (doc: Publicacione): EscrituraDePublicacion => ({
  estado: 'hecho',
  id: doc.id,
  titulo: doc.titulo,
  actualizadoEn: doc.updatedAt,
})

async function conResultado(operacion: () => Promise<Publicacione>) {
  const escritura = await escribirDocumento(operacion)
  return escritura.estado === 'hecho' ? hecho(escritura.documento) : escritura
}

// Adaptador de Payload de las escrituras de publicaciones, con el mecanismo de borradores de
// Payload: «Guardar borrador» escribe una versión borrador (`draft: true`, sin validar lo
// obligatorio y sin tocar la fila principal, que es lo público); «Publicar» escribe
// `_status: 'published'` sin `draft` (valida todo y actualiza lo público); «Despublicar» vuelve la
// fila principal a borrador. Local API con `overrideAccess: false` y el usuario de la sesión: los
// hooks de la colección invalidan la caché del sitio según esas reglas.
export function crearEscrituraDePublicaciones(
  sesion: SesionDelPanel,
): RepositorioDeEscrituraDePublicaciones {
  const { payload, usuario } = sesion
  const permisos = { overrideAccess: false, user: usuario, depth: 0 } as const
  const escribir = (id: number | null, datos: PublicacionValidada, modo: ModoDeGuardado) => {
    if (modo === 'borrador') {
      const data = { ...campos(datos), _status: 'draft' as const }
      return id === null
        ? payload.create({ collection: COLECCION, data, draft: true, ...permisos })
        : payload.update({ collection: COLECCION, id, data, draft: true, ...permisos })
    }
    const data = { ...campos(datos), _status: 'published' as const }
    if (id !== null) return payload.update({ collection: COLECCION, id, data, ...permisos })
    if (datos.categoria === null || !datos.contenido)
      throw new TypeError('Una publicación nueva se publica con su categoría y su contenido.')
    const completa = {
      ...data,
      categoria: datos.categoria,
      contenido: comoContenido(datos.contenido),
    }
    return payload.create({ collection: COLECCION, data: completa, ...permisos })
  }
  return {
    leerParaGuardar: (id) => leerParaGuardar(payload, permisos, id),
    comprobarReferencias: (pedidas) => comprobarReferencias(payload, permisos, pedidas),
    crear: (datos, modo) => conResultado(() => escribir(null, datos, modo)),
    guardar: (id, datos, modo) => conResultado(() => escribir(id, datos, modo)),
    despublicar: (id) =>
      conResultado(() =>
        payload.update({ collection: COLECCION, id, data: { _status: 'draft' }, ...permisos }),
      ),
    eliminar: (id) =>
      conResultado(() => payload.delete({ collection: COLECCION, id, ...permisos })),
  }
}
