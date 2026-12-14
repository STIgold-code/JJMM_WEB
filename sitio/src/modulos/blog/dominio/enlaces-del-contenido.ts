// Enlaces dentro del contenido de una publicación. El servidor vuelve a aplicar esta regla
// recorriendo el JSON (el navegador no es de fiar): solo se publican páginas https de otros
// sitios, rutas de este sitio, correos y celulares (S9: nunca teléfonos fijos). Nada de
// `javascript:`, `data:` ni otros esquemas. Cada forma aceptada también la acepta tal cual el
// campo de enlace de Payload (`validateUrl`), así Payload nunca la reescribe al guardar.
export type TipoDeEnlace = 'externo' | 'interno' | 'correo' | 'telefono'

export const LARGO_MAXIMO_DE_ENLACE = 2000

// Una sola barra al inicio (dos serían otro dominio) y los caracteres de una ruta del sitio.
const RUTA_DEL_SITIO = /^\/(?!\/)[\w\-./]*(?:\?[-;&=%\w]*)?(?:#[\w-]+)?$/
const CORREO = /^mailto:[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/
const CELULAR = /^tel:(?:\+51)?9\d{8}$/
// Espacios, controles y caracteres que no van sin codificar en una dirección.
const CARACTERES_PROHIBIDOS = /[\s\u0000-\u001f\u007f<>"'`\\]/

function esPaginaHttps(url: string): boolean {
  if (!url.startsWith('https://') || CARACTERES_PROHIBIDOS.test(url) || !URL.canParse(url))
    return false
  const { hostname, username, password } = new URL(url)
  return hostname.includes('.') && username === '' && password === ''
}

export function tipoDeEnlace(url: string): TipoDeEnlace | null {
  if (url.length === 0 || url.length > LARGO_MAXIMO_DE_ENLACE) return null
  if (RUTA_DEL_SITIO.test(url)) return 'interno'
  if (CORREO.test(url)) return 'correo'
  if (CELULAR.test(url)) return 'telefono'
  return esPaginaHttps(url) ? 'externo' : null
}

// Lo que el sitio público hace con `newTab`: `target="_blank"` y `rel="noopener noreferrer"`.
export const abreEnPestanaNueva = (tipo: TipoDeEnlace): boolean => tipo === 'externo'

// Texto oculto que anuncia la pestaña nueva a quien usa un lector de pantalla (como el menú).
export const AVISO_DE_PESTANA_NUEVA = ' (se abre en una pestaña nueva)'

export const ERROR_DE_ENLACE =
  'Usa una página de otro sitio (https://…), una de este sitio (/guia), un correo (mailto:…) o un celular (tel:951965242).'

export function errorDeEnlace(url: string): string | null {
  if (url.trim() === '') return 'Escribe la dirección del enlace.'
  return tipoDeEnlace(url.trim()) ? null : ERROR_DE_ENLACE
}
