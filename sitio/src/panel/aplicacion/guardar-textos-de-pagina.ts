import {
  ERROR_DATOS_DE_LOS_TEXTOS,
  ERROR_TEXTOS_CAMBIADOS,
  PAGINAS,
} from '../dominio/textos-de-pagina'
import {
  type ErroresDeTextos,
  type TextosValidados,
  validarTextosDePagina,
} from '../dominio/validacion-de-textos-de-pagina'
import {
  type EstadoDelGuardadoDeGlobal,
  estadoDeLaGlobal,
  type ResultadoDeGlobal,
} from './escritura-de-globales'

// Guardar los textos de /guia o /blog (globales `guia-de-clientes` y `pagina-del-blog`). Todo
// llega del navegador como `unknown` y se valida aquí. El repositorio parte de lo guardado,
// rechaza un formulario viejo, escribe solo los campos del formulario (más lo que el grupo `seo`
// ya tenía) y nunca toca lo demás de la global.
export interface RepositorioDeTextosDePagina {
  actualizar(textos: TextosValidados): Promise<ResultadoDeGlobal>
}

export type EstadoDelGuardadoDeTextos = EstadoDelGuardadoDeGlobal<ErroresDeTextos>

const REVISA = 'Revisa este dato: no se pudo guardar así.'

// Las rutas con que Payload nombra los campos rechazados (`titulo`, `seo.descripcion`), a su campo.
function erroresDeCampos(campos: readonly string[]): ErroresDeTextos | null {
  const campo: Record<string, string> = {}
  for (const ruta of campos) {
    const nombre = ruta.startsWith('seo.')
      ? `seo${ruta.charAt(4).toUpperCase()}${ruta.slice(5)}`
      : ruta
    campo[nombre] = REVISA
  }
  return campos.length > 0 ? campo : null
}

export async function guardarTextosDePagina(
  repositorio: RepositorioDeTextosDePagina,
  formulario: unknown,
): Promise<EstadoDelGuardadoDeTextos> {
  const validacion = validarTextosDePagina(formulario)
  if (!validacion.valido) return { estado: 'invalido', errores: validacion.errores }
  const { datos } = validacion
  return estadoDeLaGlobal<ErroresDeTextos>(await repositorio.actualizar(datos), {
    aviso: PAGINAS[datos.pagina].aviso,
    desactualizada: { general: ERROR_TEXTOS_CAMBIADOS },
    invalido: ERROR_DATOS_DE_LOS_TEXTOS,
    erroresDeCampos,
  })
}
