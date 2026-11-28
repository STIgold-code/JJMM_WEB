import { ERROR_IMAGEN_INEXISTENTE } from '../dominio/errores-del-carrusel'
import { type ErroresDeSeccion, erroresDePayloadDeLaSeccion } from '../dominio/errores-de-seccion'
import { ERROR_DATOS_DE_LA_PAGINA, ERROR_DESACTUALIZADA } from '../dominio/pagina-de-inicio'
import {
  avisoDeSeccionGuardada,
  ERROR_ANCLA_REPETIDA,
  ERROR_SIN_SECCION,
  ERROR_TEXTO_NO_SOPORTADO,
} from '../dominio/seccion-del-inicio'
import type { ContenidoValidado } from '../dominio/validacion-de-contenido-de-seccion'
import { validarSeccion } from '../dominio/validacion-de-seccion'
import type { EstadoDelGuardadoDeGlobal } from './escritura-de-globales'
import type {
  RepositorioDeEscrituraDelInicio,
  ResultadoDelInicio,
} from './guardar-pagina-de-inicio'
import { textoDelRechazo } from './resultados-de-escritura'

// Guardar una de las seis secciones del inicio que no son el carrusel. Todo llega del navegador
// como `unknown` y se valida aquí; las imágenes tienen que existir y ser imágenes. El repositorio
// parte de lo guardado: cambia solo los campos que edita el formulario en ese bloque, deja los
// demás bloques intactos y no escribe si la página cambió desde que se abrió el formulario.
export type EstadoDelGuardadoDeSeccion = EstadoDelGuardadoDeGlobal<ErroresDeSeccion>

type CampoDeImagen = 'imagenDeLaRueda' | 'fotoDelMapa'

function imagenesDe(contenido: ContenidoValidado): [CampoDeImagen, number][] {
  if (contenido.tipo === 'servicios') return [['imagenDeLaRueda', contenido.imagenDeLaRueda]]
  if (contenido.tipo === 'contacto' && contenido.canales.fotoDelMapa !== null)
    return [['fotoDelMapa', contenido.canales.fotoDelMapa]]
  return []
}

const invalido = (errores: ErroresDeSeccion): EstadoDelGuardadoDeSeccion => ({
  estado: 'invalido',
  errores,
})

function erroresDelResultado(resultado: ResultadoDelInicio): ErroresDeSeccion | string {
  switch (resultado.estado) {
    case 'desactualizada':
      return { general: ERROR_DESACTUALIZADA, desactualizada: true }
    case 'sin-seccion':
      return { general: ERROR_SIN_SECCION, desactualizada: true }
    case 'ancla-repetida':
      return { ancla: ERROR_ANCLA_REPETIDA }
    case 'texto-no-soportado':
      return ERROR_TEXTO_NO_SOPORTADO
    case 'invalido':
      return erroresDePayloadDeLaSeccion(resultado.campos) ?? ERROR_DATOS_DE_LA_PAGINA
    case 'hecho':
      return {}
    default:
      return textoDelRechazo(resultado, {
        inexistente: ERROR_DATOS_DE_LA_PAGINA,
        invalido: ERROR_DATOS_DE_LA_PAGINA,
      })
  }
}

export async function guardarSeccionDelInicio(
  repositorio: RepositorioDeEscrituraDelInicio,
  formulario: unknown,
): Promise<EstadoDelGuardadoDeSeccion> {
  const validacion = validarSeccion(formulario)
  if (!validacion.valido) return invalido(validacion.errores)
  const seccion = validacion.datos
  const imagenes = imagenesDe(seccion.contenido)
  const existentes = await repositorio.imagenesExistentes(imagenes.map(([, id]) => id))
  const faltantes = imagenes.filter(([, id]) => !existentes.has(id))
  if (faltantes.length > 0)
    return invalido(
      Object.fromEntries(faltantes.map(([campo]) => [campo, ERROR_IMAGEN_INEXISTENTE])),
    )
  const resultado = await repositorio.actualizar({ tipo: 'seccion', seccion })
  if (resultado.estado === 'hecho') {
    const aviso = avisoDeSeccionGuardada(seccion.encabezado.titulo)
    return { estado: 'guardado', aviso, actualizadoEn: resultado.actualizadoEn }
  }
  const errores = erroresDelResultado(resultado)
  return typeof errores === 'string' ? { estado: 'error', error: errores } : invalido(errores)
}
