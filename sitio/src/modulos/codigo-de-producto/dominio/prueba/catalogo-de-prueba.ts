import { armarCatalogo, type Catalogo, type Nivel, type Producto } from '../catalogo'

// Catálogo chico para las pruebas: dos segmentos con sus familias y clases. Algunos nombres
// no existen en el catálogo real; sirven para probar el orden de la búsqueda.
export const NIVELES_DE_PRUEBA: readonly Nivel[] = [
  { clave: '43', nombre: 'Difusión de tecnologías de información' },
  { clave: '4321', nombre: 'Equipo informático y accesorios' },
  { clave: '432115', nombre: 'Computadores' },
  { clave: '50', nombre: 'Alimentos, bebidas y tabaco' },
  { clave: '5020', nombre: 'Bebidas' },
  { clave: '502022', nombre: 'Bebidas alcohólicas' },
  { clave: '502023', nombre: 'Bebidas no alcohólicas' },
]

export const PRODUCTOS_DE_PRUEBA: readonly Producto[] = [
  { codigo: '43211503', nombre: 'Computadores notebook' },
  { codigo: '43211507', nombre: 'Computadores de escritorio' },
  { codigo: '50202201', nombre: 'Cerveza' },
  { codigo: '50202301', nombre: 'Agua' },
  { codigo: '50202302', nombre: 'Hielo de agua' },
  { codigo: '50202303', nombre: 'Paraguas para bebidas' },
  { codigo: '50202306', nombre: 'Refrescos' },
  { codigo: '50202310', nombre: 'Agua mineral' },
]

export function catalogoDePrueba(): Catalogo {
  return armarCatalogo(NIVELES_DE_PRUEBA, PRODUCTOS_DE_PRUEBA)
}

export const codigosDe = (catalogo: Catalogo, indices: readonly number[]): string[] =>
  indices.map((indice) => catalogo.productos[indice]?.codigo ?? '?')
