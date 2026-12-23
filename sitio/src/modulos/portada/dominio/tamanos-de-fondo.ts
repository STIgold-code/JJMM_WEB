// Atributo `sizes` de una portada que cubre el hero (`object-fit: cover`).
//
// El hero mide como mucho 40rem de alto (`carrusel.module.css`). Una imagen que lo cubre se
// dibuja con ese alto y el ancho que le toque por su proporción, que puede ser mayor que la
// pantalla: en un celular siempre lo es. Decir «100vw» hace que el navegador pida un archivo más
// chico del que dibuja y la portada se ve borrosa.
const ALTO_MAXIMO_DEL_HERO = 640

// Corte del diseño (igual que las media queries de la v4).
export const MEDIA_CELULAR = '(max-width: 45.99rem)'

// En el celular se pide la mitad del ancho dibujado: con pantallas de densidad 2 a 3 equivale a
// una densidad real de 1 a 1,5, que se ve nítida sin bajar un archivo de escritorio con datos
// móviles.
const FRACCION_EN_CELULAR = 0.5

interface Medidas {
  ancho: number
  alto: number
}

export function tamanosDeFondo({ ancho, alto }: Medidas): string {
  if (ancho <= 0 || alto <= 0) return '100vw'
  const anchoQueCubre = (ALTO_MAXIMO_DEL_HERO * ancho) / alto
  const enCelular = Math.round(anchoQueCubre * FRACCION_EN_CELULAR)
  return `${MEDIA_CELULAR} ${enCelular}px, max(100vw, ${Math.round(anchoQueCubre)}px)`
}
