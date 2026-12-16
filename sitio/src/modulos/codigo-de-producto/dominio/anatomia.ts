import { type Catalogo, claseDe, codigoCompleto, type Producto } from './catalogo'

// Anatomía de un código (S3): los 8 dígitos de dos en dos, del rubro general al producto exacto.

export const ROTULOS_DE_NIVEL = ['Segmento', 'Familia', 'Clase', 'Producto'] as const
const LARGOS = [2, 4, 6, 8] as const

// Textos que afirman que el código de la clase sirve cuando ningún producto describe lo que se
// vende. Respaldo: Anexo N.° 1 de la R.S. N.° 000123-2022/SUNAT, campo «Código de producto
// SUNAT» de la factura: «Se debe considerar el tercer nivel jerárquico del código Internacional
// UNSPSC» (el tercer nivel es la clase). Todo texto que lo afirme sale de aquí y de ningún otro
// lugar; no se mencionan reglas de validación ni fechas, que no están confirmadas.
export const TEXTOS_DEL_CODIGO_DE_CLASE = {
  enLaGuia: 'Si tu producto no aparece, sube un nivel y usa el código de su clase.',
  enElDetalle: '¿No es exactamente tu producto? Usa el código de la clase:',
  enLaClase:
    'Código de la clase. Sirve cuando ninguno de sus productos describe exactamente lo que vendes.',
} as const

export interface ParteDelCodigo {
  // Clave del nivel (2, 4 o 6 dígitos) o el código del producto (8).
  readonly clave: string
  // Dígitos que ya fijaron los niveles anteriores (se dibujan atenuados).
  readonly anteriores: string
  // El par que agrega esta parte.
  readonly par: string
  readonly rotulo: (typeof ROTULOS_DE_NIVEL)[number]
  readonly nombre: string
  // Segmento, familia y clase tienen su página; el producto no.
  readonly esNivel: boolean
}

export const codigoDeClase = (codigo: string): string => codigoCompleto(claseDe(codigo))

export function anatomiaDelCodigo(catalogo: Catalogo, producto: Producto): ParteDelCodigo[] {
  const { codigo } = producto
  return LARGOS.map((largo, posicion) => {
    const clave = codigo.slice(0, largo)
    const esNivel = largo < 8
    return {
      clave,
      anteriores: clave.slice(0, -2),
      par: clave.slice(-2),
      rotulo: ROTULOS_DE_NIVEL[posicion] ?? 'Producto',
      nombre: esNivel ? (catalogo.niveles.get(clave) ?? '') : producto.nombre,
      esNivel,
    }
  })
}
