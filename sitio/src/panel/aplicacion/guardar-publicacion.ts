import type { Rol } from '@/compartido/dominio/roles'

import type { EstadoDePublicacion } from '../dominio/estado-de-publicacion'
import { ERROR_DE_FORMULARIO } from '../dominio/formularios'
import { leerId } from '../dominio/identificadores'
import { puedeEliminarPublicaciones } from '../dominio/publicaciones'
import type { Aviso } from '../dominio/respuesta-al-mensaje'
import {
  type ModoDeGuardado,
  type PublicacionValidada,
  validarPublicacion,
} from '../dominio/validacion-de-publicacion'
import {
  ERROR_AL_DESPUBLICAR,
  ERROR_PUBLICACION_CAMBIADA,
  type EscrituraDePublicacion,
  type EstadoDelGuardadoDePublicacion,
  type EstadoParaGuardar,
  type RepositorioDeEscrituraDePublicaciones,
  TEXTOS_DE_PUBLICACIONES,
} from './escritura-de-publicaciones'
import { ERROR_SIN_PERMISO } from './gestionar-mensajes'
import {
  errorDeConsistencia,
  erroresDelCampo,
  erroresDeReferencias,
} from './referencias-de-publicacion'
import {
  estadoDelRechazo,
  type RechazoDelRepositorio,
  type ResultadoDeAccionRapida,
  textoDelRechazo,
} from './resultados-de-escritura'

// Guardar borrador, publicar, despublicar y eliminar una publicación. Todo lo que llega del
// navegador es `unknown` y se valida aquí; el repositorio escribe con los permisos de la sesión.
const error = (texto: string): EstadoDelGuardadoDePublicacion => ({ estado: 'error', error: texto })

function avisoDelGuardado(modo: ModoDeGuardado, estabaPublicada: boolean): Aviso {
  if (modo === 'publicar')
    return {
      titulo: estabaPublicada ? 'Cambios publicados' : 'Publicación publicada',
      detalle: 'Ya se ve en el blog.',
    }
  return {
    titulo: 'Borrador guardado',
    detalle: estabaPublicada
      ? 'El blog sigue mostrando la versión publicada.'
      : 'Nadie lo ve hasta que lo publiques.',
  }
}

// Un 400 va junto a su campo (por ejemplo, la dirección repetida); lo demás, como error.
function rechazado(rechazo: RechazoDelRepositorio): EstadoDelGuardadoDePublicacion {
  const estado = estadoDelRechazo(rechazo, erroresDelCampo, TEXTOS_DE_PUBLICACIONES)
  if (estado.estado === 'invalido') return estado
  return error(textoDelRechazo(rechazo, TEXTOS_DE_PUBLICACIONES))
}

function estadoTrasGuardar(modo: ModoDeGuardado, estabaPublicada: boolean): EstadoDePublicacion {
  if (modo === 'publicar') return 'publicada'
  return estabaPublicada ? 'publicada-con-cambios' : 'borrador'
}

function respuesta(
  escritura: EscrituraDePublicacion,
  datos: PublicacionValidada,
  modo: ModoDeGuardado,
  guardada: EstadoParaGuardar | null,
): EstadoDelGuardadoDePublicacion {
  if (escritura.estado !== 'hecho') return rechazado(escritura)
  const estabaPublicada = guardada?.publicada ?? false
  const estado = estadoTrasGuardar(modo, estabaPublicada)
  return {
    estado: 'guardado',
    aviso: avisoDelGuardado(modo, estabaPublicada),
    publicacion: {
      id: escritura.id,
      estado,
      actualizadoEn: escritura.actualizadoEn,
      // Lo publicado tiene la dirección que se acaba de publicar; un borrador no cambia la pública.
      slugPublico: modo === 'publicar' ? datos.slug : null,
    },
  }
}

// `null`: se puede escribir. Si no, el estado que corta el guardado.
async function antesDeEscribir(
  repositorio: RepositorioDeEscrituraDePublicaciones,
  datos: PublicacionValidada,
  guardada: EstadoParaGuardar | null,
): Promise<EstadoDelGuardadoDePublicacion | null> {
  if (guardada && guardada.actualizadoEn !== datos.actualizadoEn)
    return error(ERROR_PUBLICACION_CAMBIADA)
  const consistencia = errorDeConsistencia(datos, guardada)
  if (consistencia === 'formulario')
    return { estado: 'invalido', errores: { general: ERROR_DE_FORMULARIO } }
  if (consistencia) return { estado: 'invalido', errores: consistencia }
  const referencias = await erroresDeReferencias(repositorio, datos)
  return referencias ? { estado: 'invalido', errores: referencias } : null
}

// `id` nulo crea la publicación (como borrador o ya publicada).
export async function guardarPublicacion(
  repositorio: RepositorioDeEscrituraDePublicaciones,
  entrada: { id: unknown; formulario: unknown; modo: ModoDeGuardado },
): Promise<EstadoDelGuardadoDePublicacion> {
  const id = entrada.id === null ? null : leerId(entrada.id)
  if (entrada.id !== null && id === null) return error(TEXTOS_DE_PUBLICACIONES.inexistente)
  const validacion = validarPublicacion(entrada.formulario, entrada.modo)
  if (!validacion.valido) return { estado: 'invalido', errores: validacion.errores }
  const { datos } = validacion
  const guardada = id === null ? null : await repositorio.leerParaGuardar(id)
  if (id !== null && !guardada) return error(TEXTOS_DE_PUBLICACIONES.inexistente)
  const corte = await antesDeEscribir(repositorio, datos, guardada)
  if (corte) return corte
  const escritura =
    id === null
      ? await repositorio.crear(datos, entrada.modo)
      : await repositorio.guardar(id, datos, entrada.modo)
  return respuesta(escritura, datos, entrada.modo, guardada)
}

export async function despublicarPublicacion(
  repositorio: RepositorioDeEscrituraDePublicaciones,
  entrada: { id: unknown },
): Promise<EstadoDelGuardadoDePublicacion> {
  const id = leerId(entrada.id)
  if (id === null) return error(TEXTOS_DE_PUBLICACIONES.inexistente)
  const escritura = await repositorio.despublicar(id)
  if (escritura.estado === 'invalido') return error(ERROR_AL_DESPUBLICAR)
  if (escritura.estado !== 'hecho')
    return error(textoDelRechazo(escritura, TEXTOS_DE_PUBLICACIONES))
  return {
    estado: 'guardado',
    aviso: {
      titulo: 'Publicación despublicada',
      detalle: 'Ya no se ve en el blog; sigue aquí como borrador.',
    },
    publicacion: {
      id,
      estado: 'borrador',
      actualizadoEn: escritura.actualizadoEn,
      slugPublico: null,
    },
  }
}

// El rol sale de la sesión del servidor, nunca del navegador.
export async function eliminarPublicacion(
  repositorio: RepositorioDeEscrituraDePublicaciones,
  entrada: { id: unknown; rol: Rol },
): Promise<ResultadoDeAccionRapida> {
  if (!puedeEliminarPublicaciones(entrada.rol)) return { ok: false, error: ERROR_SIN_PERMISO }
  const id = leerId(entrada.id)
  if (id === null) return { ok: false, error: TEXTOS_DE_PUBLICACIONES.inexistente }
  const escritura = await repositorio.eliminar(id)
  if (escritura.estado !== 'hecho')
    return { ok: false, error: textoDelRechazo(escritura, TEXTOS_DE_PUBLICACIONES) }
  return {
    ok: true,
    aviso: {
      titulo: 'Publicación eliminada',
      detalle: `Se borró «${escritura.titulo}» y su historial.`,
    },
  }
}
