import type { NextConfig } from 'next'

// El panel propio pasó de /panel a /admin (la única entrada del equipo). Las direcciones viejas
// llevan a la misma pantalla bajo /admin, con su consulta (Next la conserva). Las importa
// `next.config.ts`, así que este archivo no usa alias (`@/`) ni importa código: solo datos.
//
// Temporales (307), no permanentes: /panel se usó solo unos días y un 301 queda guardado en el
// navegador sin fecha de vencimiento, así que la dirección no se podría volver a usar.
//
// `[^.]+` deja fuera lo que tiene un punto: las imágenes de `public/panel/` (logotipo, marca,
// sello, fondo del ingreso) siguen en /panel/ y las usan los dos paneles. Las redirecciones de
// Next se aplican antes que los archivos de `public/`, así que sin esa excepción se romperían.
// Ninguna pantalla del panel tiene un punto en su ruta.

type Redireccion = Awaited<ReturnType<NonNullable<NextConfig['redirects']>>>[number]

const temporal = (source: string, destination: string): Redireccion => ({
  source,
  destination,
  permanent: false,
})

export const REDIRECCIONES_DEL_PANEL: readonly Redireccion[] = [
  temporal('/panel', '/admin'),
  temporal('/panel/:ruta([^.]+)', '/admin/:ruta'),
]
