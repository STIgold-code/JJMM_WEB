// Errores del formulario de una sección del inicio, nombrados como sus campos. Los de cada cifra
// y cada opción van por su posición en la lista.
export type CampoDeCifra = 'prefijo' | 'valor' | 'sufijo' | 'descripcion'

export interface ErroresDeSeccion {
  general?: string
  // Alguien guardó la página mientras tanto: aviso fijo que pide recargar.
  desactualizada?: true
  titulo?: string
  bajada?: string
  ancla?: string
  cifras?: string
  cifra?: Record<number, Partial<Record<CampoDeCifra, string>>>
  presentacion?: string
  imagenDeLaRueda?: string
  textoDelBoton?: string
  encabezadoDeCaracteristicas?: string
  notaAlPie?: string
  formularioTitulo?: string
  formularioTexto?: string
  formularioBoton?: string
  opciones?: string
  opcion?: Record<number, string>
  comoLlegar?: string
  botonDelMapa?: string
  fotoDelMapa?: string
}

export type CampoSimpleDeSeccion = Exclude<
  keyof ErroresDeSeccion,
  'general' | 'desactualizada' | 'cifra' | 'opcion'
>

const REVISA = 'Revisa este dato: no se pudo guardar así.'
const IMAGEN = 'Esa imagen ya no está en «Imágenes». Elige otra.'
const ANCLA = 'Usa minúsculas, números y guiones, sin #. Por ejemplo «planes».'

// Cómo nombra Payload cada campo del bloque (rutas relativas al bloque) y su texto en el panel.
const CAMPOS_DE_PAYLOAD: Readonly<Record<string, [CampoSimpleDeSeccion, string]>> = {
  titulo: ['titulo', REVISA],
  bajada: ['bajada', REVISA],
  ancla: ['ancla', ANCLA],
  cifras: ['cifras', REVISA],
  presentacion: ['presentacion', REVISA],
  imagenDeLaRueda: ['imagenDeLaRueda', IMAGEN],
  textoDelBoton: ['textoDelBoton', REVISA],
  encabezadoDeCaracteristicas: ['encabezadoDeCaracteristicas', REVISA],
  notaAlPie: ['notaAlPie', 'No publiques montos: los precios se muestran como «Consultar».'],
  'formulario.titulo': ['formularioTitulo', REVISA],
  'formulario.texto': ['formularioTexto', REVISA],
  'formulario.textoDelBoton': ['formularioBoton', REVISA],
  'formulario.opcionesDeServicio': ['opciones', 'Deja al menos una opción.'],
  'canales.comoLlegar': ['comoLlegar', REVISA],
  'canales.botonDelMapa': ['botonDelMapa', REVISA],
  'canales.fotoDelMapa': ['fotoDelMapa', IMAGEN],
}

const CAMPOS_DE_CIFRA: readonly CampoDeCifra[] = ['prefijo', 'valor', 'sufijo', 'descripcion']
const CIFRA = /^cifras\.(\d+)\.(\w+)$/
const OPCION = /^formulario\.opcionesDeServicio\.(\d+)\.texto$/

function anotarCifra(errores: ErroresDeSeccion, ruta: string): boolean {
  const [, indice, nombre] = CIFRA.exec(ruta) ?? []
  const campo = CAMPOS_DE_CIFRA.find((c) => c === nombre)
  if (indice === undefined || !campo) return false
  const posicion = Number(indice)
  errores.cifra = {
    ...errores.cifra,
    [posicion]: { ...errores.cifra?.[posicion], [campo]: REVISA },
  }
  return true
}

function anotarOpcion(errores: ErroresDeSeccion, ruta: string): boolean {
  const [, indice] = OPCION.exec(ruta) ?? []
  if (indice === undefined) return false
  errores.opcion = { ...errores.opcion, [Number(indice)]: REVISA }
  return true
}

// Lo que la colección rechazó (un 400), con rutas relativas al bloque, junto a su campo. Una ruta
// que el panel no conoce (por ejemplo, de otra sección) no tiene dónde mostrarse: `null` si
// ninguna es de este formulario.
export function erroresDePayloadDeLaSeccion(rutas: readonly string[]): ErroresDeSeccion | null {
  const errores: ErroresDeSeccion = {}
  for (const ruta of rutas) {
    if (anotarCifra(errores, ruta) || anotarOpcion(errores, ruta)) continue
    const propio = CAMPOS_DE_PAYLOAD[ruta]
    if (propio) errores[propio[0]] = propio[1]
  }
  return Object.keys(errores).length > 0 ? errores : null
}

// Al agregar, quitar o mover filas, los errores por posición ya no corresponden.
export function sinErroresDeLista(
  errores: Partial<ErroresDeSeccion>,
  lista: 'cifras' | 'opciones',
): Partial<ErroresDeSeccion> {
  if (lista === 'cifras') {
    const { cifra: _, cifras: __, ...resto } = errores
    return resto
  }
  const { opcion: _, opciones: __, ...resto } = errores
  return resto
}
