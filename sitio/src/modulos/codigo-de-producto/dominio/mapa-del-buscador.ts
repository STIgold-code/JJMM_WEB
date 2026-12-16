import { rutaDeNivel, RUTA_DEL_BUSCADOR } from './rutas'

// Páginas del buscador que van al sitemap (S7): la raíz y una por cada segmento, familia y clase.
// Los resultados de búsqueda (`?q=`) quedan fuera: no se indexan.
export function rutasDelMapaDelBuscador(claves: Iterable<string>): string[] {
  return [RUTA_DEL_BUSCADOR, ...[...claves].sort().map(rutaDeNivel)]
}
