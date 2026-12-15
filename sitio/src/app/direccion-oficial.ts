import type { NextConfig } from 'next'

// El sitio tiene una sola dirección oficial: la de `NEXT_PUBLIC_SITE_URL`. Mientras sea la
// dirección provisional que asigna Railway, todo el sitio pide a los buscadores que no lo
// indexen; cuando pasa a ser el dominio propio, las visitas que lleguen por la dirección de
// Railway van a la misma página del dominio. Se deduce de la URL configurada, sin otra variable
// que haya que recordar el día del lanzamiento.
//
// Lo importa `next.config.ts`, así que este archivo no usa alias (`@/`) ni importa código.
//
// Al pasar al dominio: primero se conecta el dominio en Railway y se espera su certificado, y
// recién entonces se cambia `NEXT_PUBLIC_SITE_URL`. Al revés, la dirección de Railway
// redirigiría a un dominio que todavía no responde.

type Configuracion = Required<NextConfig>
type Cabecera = Awaited<ReturnType<Configuracion['headers']>>[number]
type Redireccion = Extract<
  Awaited<ReturnType<Configuracion['redirects']>>[number],
  { permanent: boolean }
>

const SUFIJO_DE_RAILWAY = '.up.railway.app'
// Como expresión regular para el `has` de Next, que la compara con el host completo.
const HOST_DE_RAILWAY = '.+\\.up\\.railway\\.app'
// Dos reglas: con el comparador estricto de Next, `/:ruta*` no alcanza la portada.
const PORTADA = '/'
const RESTO_DEL_SITIO = '/:ruta*'
const TODO_EL_SITIO = [PORTADA, RESTO_DEL_SITIO] as const

// La variable ya se valida al compilar y al arrancar en producción (`leerUrlDelSitio`); aquí,
// sin valor o con uno que no es una URL (desarrollo), simplemente no hay reglas.
export function leerDireccionOficial(valor: string | undefined): URL | null {
  const limpio = valor?.trim()
  return limpio && URL.canParse(limpio) ? new URL(limpio) : null
}

export const esDireccionProvisional = (direccion: URL): boolean =>
  direccion.hostname.endsWith(SUFIJO_DE_RAILWAY)

// `noindex` en la cabecera y no un `Disallow` en robots.txt: con la página bloqueada el
// buscador no llega a leer la indicación y puede listar la dirección igual.
export function cabecerasDeIndexacion(oficial: URL | null): Cabecera[] {
  if (!oficial || !esDireccionProvisional(oficial)) return []
  return TODO_EL_SITIO.map((source) => ({
    source,
    headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
  }))
}

// Permanente (308): es lo que hace que los buscadores pasen cada página al dominio.
export function redireccionesALaDireccionOficial(oficial: URL | null): Redireccion[] {
  if (!oficial || esDireccionProvisional(oficial)) return []
  return TODO_EL_SITIO.map((source) => ({
    source,
    has: [{ type: 'host', value: HOST_DE_RAILWAY }],
    destination: `${oficial.origin}${source}`,
    permanent: true,
  }))
}
