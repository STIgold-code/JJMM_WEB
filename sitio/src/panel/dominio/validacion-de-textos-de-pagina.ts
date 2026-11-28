import { ERROR_DE_FORMULARIO, esObjeto } from './formularios'
import { leerTexto } from './guia-de-clientes'
import {
  type CampoDeTextos,
  esPaginaConTextos,
  LARGOS_DEL_SEO,
  PAGINAS,
  type PaginaConTextos,
} from './textos-de-pagina'
import { errorObligatorio, errorOpcional } from './validacion-de-textos'
import { leerVersionDeGlobal } from './version-de-global'

// Validación en el servidor de los textos de /guia o /blog (`unknown`): la página sale de una
// lista cerrada, cada campo con la regla de su global (obligatorio o no) y un tope, y el SEO con
// el de `campoSeo`. Un campo que no es de esa página no se lee.
export interface TextosValidados {
  pagina: PaginaConTextos
  actualizadoEn: string | null
  // Por nombre del campo de la global; los opcionales vacíos son `null`.
  textos: Record<string, string | null>
  seo: { titulo: string | null; descripcion: string | null }
}

// El error de cada campo, por su nombre en el formulario; `general`, lo que no tiene campo (en un
// panel lateral, un formulario viejo es un aviso: al cerrarlo y abrirlo se carga lo último).
export type ErroresDeTextos = Record<string, string>

export type ValidacionDeTextos =
  { valido: true; datos: TextosValidados } | { valido: false; errores: ErroresDeTextos }

const errorDelCampo = ({ etiqueta, obligatorio, maximo }: CampoDeTextos, texto: string) =>
  obligatorio
    ? errorObligatorio(texto, `Escribe el ${etiqueta.toLowerCase()}.`, maximo)
    : errorOpcional(texto, maximo)

function leerCampos(entrada: Record<string, unknown>, campos: readonly CampoDeTextos[]) {
  const leidos: Record<string, string> = {}
  for (const { nombre } of [...campos, { nombre: 'seoTitulo' }, { nombre: 'seoDescripcion' }]) {
    const texto = leerTexto(entrada[nombre])
    if (texto === null) return null
    leidos[nombre] = texto
  }
  return leidos
}

function erroresDe(leidos: Record<string, string>, campos: readonly CampoDeTextos[]) {
  const errores: Record<string, string> = {}
  for (const campo of campos) {
    const error = errorDelCampo(campo, leidos[campo.nombre] ?? '')
    if (error) errores[campo.nombre] = error
  }
  for (const nombre of ['seoTitulo', 'seoDescripcion'] as const) {
    const error = errorOpcional(leidos[nombre] ?? '', LARGOS_DEL_SEO[nombre])
    if (error) errores[nombre] = error
  }
  return errores
}

export function validarTextosDePagina(entrada: unknown): ValidacionDeTextos {
  const falla = { valido: false, errores: { general: ERROR_DE_FORMULARIO } } as const
  if (!esObjeto(entrada) || !esPaginaConTextos(entrada.pagina)) return falla
  const actualizadoEn = leerVersionDeGlobal(entrada.actualizadoEn)
  const { campos } = PAGINAS[entrada.pagina]
  const leidos = leerCampos(entrada, campos)
  if (actualizadoEn === undefined || !leidos) return falla
  const errores = erroresDe(leidos, campos)
  if (Object.keys(errores).length > 0) return { valido: false, errores }
  const textos = Object.fromEntries(campos.map(({ nombre }) => [nombre, leidos[nombre] || null]))
  return {
    valido: true,
    datos: {
      pagina: entrada.pagina,
      actualizadoEn,
      textos,
      seo: { titulo: leidos.seoTitulo || null, descripcion: leidos.seoDescripcion || null },
    },
  }
}
