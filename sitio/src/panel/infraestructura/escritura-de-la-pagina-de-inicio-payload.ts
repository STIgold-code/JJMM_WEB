import type { Payload, TypedUser } from 'payload'

import type {
  CambioDelInicio,
  RepositorioDeEscrituraDelInicio,
  ResultadoDelInicio,
} from '../aplicacion/guardar-pagina-de-inicio'
import {
  estaDesactualizada,
  reemplazarSeccion,
  reordenarSecciones,
} from '../dominio/secciones-de-inicio'
import { conCarrusel, type SeccionDePayload } from './bloque-de-carrusel-payload'
import { escribirDocumento } from './errores-de-payload'
import { imagenesExistentes } from './imagenes-existentes-payload'
import { aplicarSeccion } from './mezcla-de-bloques-de-seccion-payload'
import type { SesionDelPanel } from './sesion-del-panel'

interface Contexto {
  payload: Payload
  permisos: { overrideAccess: false; user: TypedUser; depth: 0 }
}

const SLUG = 'pagina-de-inicio'

type Rechazo = Exclude<ResultadoDelInicio, { estado: 'hecho' }>

// Las secciones con el cambio aplicado sobre lo guardado, o por qué no se puede escribir.
function seccionesNuevas(
  guardadas: SeccionDePayload[],
  cambio: CambioDelInicio,
): SeccionDePayload[] | Rechazo {
  if (cambio.tipo === 'orden')
    return reordenarSecciones(guardadas, cambio.ids) ?? { estado: 'desactualizada' }
  if (cambio.tipo === 'seccion') return aplicarSeccion(guardadas, cambio.seccion)
  const { carrusel } = cambio
  const nuevas = reemplazarSeccion(guardadas, carrusel.seccion, (s) => conCarrusel(s, carrusel))
  return nuevas ?? { estado: 'sin-seccion' }
}

function versionDelFormulario(cambio: CambioDelInicio): string {
  if (cambio.tipo === 'carrusel') return cambio.carrusel.actualizadoEn
  return cambio.tipo === 'seccion' ? cambio.seccion.actualizadoEn : cambio.actualizadoEn
}

// El bloque que el cambio edita (el orden no edita ninguno).
function bloqueDelCambio(cambio: CambioDelInicio): string | null {
  if (cambio.tipo === 'carrusel') return cambio.carrusel.seccion
  return cambio.tipo === 'seccion' ? cambio.seccion.seccion : null
}

// Payload nombra los campos rechazados desde la global (`secciones.<i>.portadas.0.imagen`); los
// del bloque editado pasan a ser relativos a él. Los de otras secciones quedan como vienen.
function rutasDelBloque(campos: readonly string[], indice: number): string[] {
  const prefijo = `secciones.${indice}.`
  return campos.map((campo) => (campo.startsWith(prefijo) ? campo.slice(prefijo.length) : campo))
}

// Lee la página guardada (`depth: 0`: las relaciones como ids, tal cual se escriben), comprueba
// que nadie la cambió desde que se abrió el formulario, aplica el cambio sobre lo guardado y la
// escribe entera en una sola llamada: las demás secciones van exactamente como estaban.
async function actualizar(
  { payload, permisos }: Contexto,
  cambio: CambioDelInicio,
): Promise<ResultadoDelInicio> {
  const pagina = await payload.findGlobal({ slug: SLUG, ...permisos })
  if (estaDesactualizada(pagina.updatedAt ?? null, versionDelFormulario(cambio)))
    return { estado: 'desactualizada' }
  const secciones = seccionesNuevas(pagina.secciones ?? [], cambio)
  if (!Array.isArray(secciones)) return secciones
  const escritura = await escribirDocumento(() =>
    payload.updateGlobal({ slug: SLUG, data: { secciones }, ...permisos }),
  )
  if (escritura.estado === 'hecho')
    return { estado: 'hecho', actualizadoEn: escritura.documento.updatedAt ?? '' }
  const bloque = bloqueDelCambio(cambio)
  if (escritura.estado !== 'invalido' || bloque === null) return escritura
  const indice = secciones.findIndex((s) => s.id === bloque)
  return { ...escritura, campos: rutasDelBloque(escritura.campos, indice) }
}

// Adaptador de Payload de las escrituras de la página de inicio: Local API con
// `overrideAccess: false` y el usuario de la sesión. El hook de la global invalida la caché del
// sitio público (corre dentro de Next).
export function crearEscrituraDeLaPaginaDeInicio(
  sesion: SesionDelPanel,
): RepositorioDeEscrituraDelInicio {
  const permisos = { overrideAccess: false, user: sesion.usuario, depth: 0 } as const
  const contexto: Contexto = { payload: sesion.payload, permisos }
  return {
    imagenesExistentes: (ids) => imagenesExistentes(contexto.payload, permisos, ids),
    actualizar: (cambio) => actualizar(contexto, cambio),
  }
}
