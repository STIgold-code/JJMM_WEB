import { type Catalogo, CLAVE_RAIZ, codigoCompleto, esClaveDeNivel } from './catalogo'
import { plural } from './formato'

// Explorador del catálogo (S4): la raíz lista los segmentos, cada segmento sus familias, cada
// familia sus clases y cada clase sus productos.

export interface PasoDeRuta {
  readonly clave: string
  readonly nombre: string
}

export interface HijoDelNivel extends PasoDeRuta {
  // «12 familias», «3 clases» o «8 productos».
  readonly cuantos: string
}

interface BaseDeVista {
  readonly clave: string
  readonly titulo: string
  readonly conteo: string
  // Del segmento al nivel actual (vacía en la raíz).
  readonly ruta: readonly PasoDeRuta[]
}

export type VistaDelNivel =
  | (BaseDeVista & { readonly tipo: 'niveles'; readonly hijos: readonly HijoDelNivel[] })
  | (BaseDeVista & {
      readonly tipo: 'productos'
      readonly codigoDeClase: string
      readonly indices: readonly number[]
    })

export const TITULO_DEL_EXPLORADOR = 'Explora por rubro'

// Qué cuenta cada nivel según el largo de su clave.
const NOMBRES_DE_HIJOS: Record<number, readonly [string, string]> = {
  0: ['segmento', 'segmentos'],
  2: ['familia', 'familias'],
  4: ['clase', 'clases'],
  6: ['producto', 'productos'],
}

function cuantosHijos(catalogo: Catalogo, clave: string): number {
  if (clave.length === 6) return catalogo.productosPorClase.get(clave)?.length ?? 0
  return catalogo.hijos.get(clave)?.length ?? 0
}

function textoDeHijos(catalogo: Catalogo, clave: string): string {
  const [uno, varios] = NOMBRES_DE_HIJOS[clave.length] ?? ['', '']
  return plural(cuantosHijos(catalogo, clave), uno, varios)
}

export function rutaDelNivel(catalogo: Catalogo, clave: string): PasoDeRuta[] {
  const ruta: PasoDeRuta[] = []
  for (let largo = 2; largo <= clave.length; largo += 2) {
    const ancestro = clave.slice(0, largo)
    ruta.push({ clave: ancestro, nombre: catalogo.niveles.get(ancestro) ?? '' })
  }
  return ruta
}

function conteoDeLaRaiz(catalogo: Catalogo): string {
  const productos = plural(catalogo.productos.length, 'producto', 'productos')
  return `${textoDeHijos(catalogo, CLAVE_RAIZ)} · ${productos}`
}

export function vistaDelNivel(catalogo: Catalogo, clave: string): VistaDelNivel | null {
  const esRaiz = clave === CLAVE_RAIZ
  if (!esRaiz && !(esClaveDeNivel(clave) && catalogo.niveles.has(clave))) return null
  const base: BaseDeVista = {
    clave,
    titulo: esRaiz ? TITULO_DEL_EXPLORADOR : (catalogo.niveles.get(clave) ?? ''),
    conteo: esRaiz ? conteoDeLaRaiz(catalogo) : textoDeHijos(catalogo, clave),
    ruta: rutaDelNivel(catalogo, clave),
  }
  if (clave.length === 6) {
    const indices = catalogo.productosPorClase.get(clave) ?? []
    return { ...base, tipo: 'productos', codigoDeClase: codigoCompleto(clave), indices }
  }
  const hijos = (catalogo.hijos.get(clave) ?? []).map((hijo) => ({
    clave: hijo,
    nombre: catalogo.niveles.get(hijo) ?? '',
    cuantos: textoDeHijos(catalogo, hijo),
  }))
  return { ...base, tipo: 'niveles', hijos }
}
