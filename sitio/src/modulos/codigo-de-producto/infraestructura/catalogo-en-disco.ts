import { readFile } from 'node:fs/promises'
import path from 'node:path'

import type { RepositorioCatalogo } from '../aplicacion/repositorio-catalogo'
import { armarCatalogo, type Catalogo } from '../dominio/catalogo'
import { leerNiveles, leerProductos } from '../dominio/lectura-del-catalogo'

// El catálogo vive en el repositorio (`datos/*.tsv`, S1) y se lee del disco una sola vez por
// proceso. La ruta parte de la carpeta del proyecto (`process.cwd()`, donde corren `next start`
// y Vitest); `outputFileTracingIncludes` de `next.config.ts` lleva los archivos a la compilación.
export const CARPETA_DE_DATOS = path.join(
  process.cwd(),
  'src',
  'modulos',
  'codigo-de-producto',
  'infraestructura',
  'datos',
)

const leer = (archivo: string): Promise<string> =>
  readFile(path.join(CARPETA_DE_DATOS, archivo), 'utf8')

export async function leerCatalogoDelDisco(): Promise<Catalogo> {
  const [niveles, productos] = await Promise.all([leer('niveles.tsv'), leer('productos.tsv')])
  return armarCatalogo(leerNiveles(niveles), leerProductos(productos))
}

let enMemoria: Promise<Catalogo> | null = null

export const repositorioCatalogoEnDisco: RepositorioCatalogo = {
  obtener() {
    // Si la lectura falla no se guarda el error: la próxima petición lo vuelve a intentar.
    enMemoria ??= leerCatalogoDelDisco().catch((error: unknown) => {
      enMemoria = null
      throw error
    })
    return enMemoria
  },
}
