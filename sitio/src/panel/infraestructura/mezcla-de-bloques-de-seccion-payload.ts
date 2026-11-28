import type { ResultadoDelInicio } from '../aplicacion/guardar-pagina-de-inicio'
import { anclaRepetida } from '../dominio/nota-del-ancla'
import type { TipoDeSeccionEditable } from '../dominio/seccion-del-inicio'
import { reemplazarSeccion } from '../dominio/secciones-de-inicio'
import { leerTextoEnriquecido, parrafosALexical } from '../dominio/texto-enriquecido'
import type { ContenidoValidado } from '../dominio/validacion-de-contenido-de-seccion'
import type { SeccionValidada } from '../dominio/validacion-de-seccion'
import type { SeccionDePayload } from './bloque-de-carrusel-payload'
import { anclaDe } from './lectura-de-bloques-de-seccion-payload'

// Lo guardado de un bloque (`depth: 0`: las imágenes como ids) con lo del formulario encima. Se
// conserva todo lo demás del bloque (su `id`, `blockType`, `blockName` y cualquier campo que el
// panel no conozca); en los grupos (`formulario`, `canales`), también lo que el grupo ya tenía.
// Las filas (cifras, opciones) se escriben nuevas: nada apunta a sus ids.
type Mezcla = SeccionDePayload | 'otro-tipo' | 'texto-no-soportado'
type Mezclador = (bloque: SeccionDePayload, contenido: ContenidoValidado) => Mezcla

const quienesSomos: Mezclador = (bloque, contenido) => {
  if (bloque.blockType !== 'quienes-somos' || contenido.tipo !== 'quienes-somos') return 'otro-tipo'
  const cifras = contenido.cifras.map((cifra) => ({ ...cifra }))
  // Sin presentación en el formulario, la guardada va tal cual (el mismo objeto).
  if (contenido.presentacion === null) return { ...bloque, cifras }
  // Lo que el panel no sabe escribir (enlaces, listas, imágenes…) nunca se pisa.
  if (!leerTextoEnriquecido(bloque.presentacion).soportado) return 'texto-no-soportado'
  const { root } = bloque.presentacion
  const children = parrafosALexical(contenido.presentacion, root.children)
  return {
    ...bloque,
    cifras,
    presentacion: { ...bloque.presentacion, root: { ...root, children } },
  }
}

const servicios: Mezclador = (bloque, contenido) => {
  if (bloque.blockType !== 'servicios' || contenido.tipo !== 'servicios') return 'otro-tipo'
  const { imagenDeLaRueda, textoDelBoton } = contenido
  return { ...bloque, imagenDeLaRueda, textoDelBoton }
}

const planes: Mezclador = (bloque, contenido) => {
  if (bloque.blockType !== 'planes' || contenido.tipo !== 'planes') return 'otro-tipo'
  const { encabezadoDeCaracteristicas, textoDelBoton, notaAlPie } = contenido
  return { ...bloque, encabezadoDeCaracteristicas, textoDelBoton, notaAlPie }
}

const contacto: Mezclador = (bloque, contenido) => {
  if (bloque.blockType !== 'contacto' || contenido.tipo !== 'contacto') return 'otro-tipo'
  const { opcionesDeServicio, ...textos } = contenido.formulario
  return {
    ...bloque,
    formulario: {
      ...bloque.formulario,
      ...textos,
      opcionesDeServicio: opcionesDeServicio.map((texto) => ({ texto })),
    },
    canales: { ...bloque.canales, ...contenido.canales },
  }
}

// Sin campos propios: solo el encabezado.
const soloEncabezado: Mezclador = (bloque, contenido) =>
  bloque.blockType === contenido.tipo ? bloque : 'otro-tipo'

const MEZCLADORES: Readonly<Record<TipoDeSeccionEditable, Mezclador>> = {
  'quienes-somos': quienesSomos,
  servicios,
  planes,
  'por-que-elegirnos': soloEncabezado,
  clientes: soloEncabezado,
  contacto,
}

function conSeccion(bloque: SeccionDePayload, { encabezado, contenido }: SeccionValidada): Mezcla {
  const mezcla = MEZCLADORES[contenido.tipo](bloque, contenido)
  if (typeof mezcla === 'string' || mezcla.blockType === 'carrusel-de-portadas') return mezcla
  return { ...mezcla, ...encabezado }
}

type Rechazo = Exclude<ResultadoDelInicio, { estado: 'hecho' }>

// Las secciones con la sección del formulario cambiada, o por qué no se puede escribir: la
// sección ya no existe o es de otro tipo (`sin-seccion`), otra usa la misma ancla, o su
// presentación tiene algo que el panel no sabe escribir.
export function aplicarSeccion(
  guardadas: readonly SeccionDePayload[],
  seccion: SeccionValidada,
): SeccionDePayload[] | Rechazo {
  let noSoportado = false
  const nuevas = reemplazarSeccion(guardadas, seccion.seccion, (bloque) => {
    const mezcla = conSeccion(bloque, seccion)
    noSoportado = mezcla === 'texto-no-soportado'
    return typeof mezcla === 'string' ? null : mezcla
  })
  if (noSoportado) return { estado: 'texto-no-soportado' }
  if (!nuevas) return { estado: 'sin-seccion' }
  const otras = guardadas.filter((s) => s.id !== seccion.seccion).map(anclaDe)
  if (anclaRepetida(otras, seccion.encabezado.ancla)) return { estado: 'ancla-repetida' }
  return nuevas
}
