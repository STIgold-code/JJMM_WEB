import type { ContenidoGuardado, SeccionParaEditar } from './seccion-del-inicio'
import type { ImagenElegida } from './selector-de-imagen'
import { normalizarParrafos, type Parrafo } from './texto-enriquecido'

// Formulario de una sección del inicio, tal como se escribe (el servidor recorta y valida). Las
// filas (cifras, opciones) llevan una `clave` estable para la lista de React; no se guarda.
export interface CifraDelFormulario {
  clave: number
  prefijo: string
  valor: string
  sufijo: string
  descripcion: string
}

export interface OpcionDelFormulario {
  clave: number
  texto: string
}

export interface EncabezadoDelFormulario {
  titulo: string
  bajada: string
  ancla: string
}

export type ContenidoDelFormulario =
  // `presentacion` nula: la guardada tiene algo que el panel no sabe escribir; no se edita y el
  // servidor la deja tal cual.
  | { tipo: 'quienes-somos'; cifras: CifraDelFormulario[]; presentacion: Parrafo[] | null }
  | { tipo: 'servicios'; imagenDeLaRueda: ImagenElegida | null; textoDelBoton: string }
  | {
      tipo: 'planes'
      encabezadoDeCaracteristicas: string
      textoDelBoton: string
      notaAlPie: string
    }
  | { tipo: 'por-que-elegirnos' }
  | { tipo: 'clientes' }
  | {
      tipo: 'contacto'
      formularioTitulo: string
      formularioTexto: string
      formularioBoton: string
      opciones: OpcionDelFormulario[]
      comoLlegar: string
      botonDelMapa: string
      fotoDelMapa: ImagenElegida | null
    }

export interface FormularioDeSeccion {
  encabezado: EncabezadoDelFormulario
  contenido: ContenidoDelFormulario
}

export const cifraNueva = (clave: number): CifraDelFormulario => ({
  clave,
  prefijo: 'Más de',
  valor: '',
  sufijo: '',
  descripcion: '',
})

export const opcionNueva = (clave: number): OpcionDelFormulario => ({ clave, texto: '' })

const conClave = <T>(filas: readonly T[]) => filas.map((fila, i) => ({ ...fila, clave: i + 1 }))

function contenidoDelFormulario(contenido: ContenidoGuardado): ContenidoDelFormulario {
  switch (contenido.tipo) {
    case 'quienes-somos':
      return {
        tipo: contenido.tipo,
        cifras: conClave(contenido.cifras).map((c) => ({
          ...c,
          prefijo: c.prefijo ?? '',
          valor: String(c.valor),
          sufijo: c.sufijo ?? '',
        })),
        // Una presentación que el panel no sabe editar no se toca: nula, el servidor la conserva.
        presentacion: contenido.presentacion.soportado ? contenido.presentacion.parrafos : null,
      }
    case 'planes':
      return { ...contenido, notaAlPie: contenido.notaAlPie ?? '' }
    case 'contacto':
      return {
        tipo: contenido.tipo,
        formularioTitulo: contenido.formulario.titulo,
        formularioTexto: contenido.formulario.texto ?? '',
        formularioBoton: contenido.formulario.textoDelBoton,
        opciones: conClave(contenido.formulario.opciones.map((texto) => ({ texto }))),
        comoLlegar: contenido.canales.comoLlegar ?? '',
        botonDelMapa: contenido.canales.botonDelMapa ?? '',
        fotoDelMapa: contenido.canales.fotoDelMapa,
      }
    default:
      return contenido
  }
}

export function formularioDeSeccion(seccion: SeccionParaEditar): FormularioDeSeccion {
  const { titulo, bajada, ancla } = seccion.encabezado
  return {
    encabezado: { titulo, bajada: bajada ?? '', ancla: ancla ?? '' },
    contenido: contenidoDelFormulario(seccion.contenido),
  }
}

function contenidoParaGuardar(contenido: ContenidoDelFormulario) {
  switch (contenido.tipo) {
    case 'quienes-somos':
      return {
        ...contenido,
        cifras: contenido.cifras.map(({ clave: _, ...cifra }) => cifra),
        presentacion: contenido.presentacion && normalizarParrafos(contenido.presentacion),
      }
    case 'servicios':
      return { ...contenido, imagenDeLaRueda: contenido.imagenDeLaRueda?.id ?? null }
    case 'contacto':
      return {
        ...contenido,
        opciones: contenido.opciones.map((opcion) => opcion.texto),
        fotoDelMapa: contenido.fotoDelMapa?.id ?? null,
      }
    default:
      return contenido
  }
}

// Lo que el navegador manda a la acción: la sección, la versión de la página que se cargó, los
// textos y las filas en su orden, y las imágenes como ids.
export const seccionParaGuardar = (
  formulario: FormularioDeSeccion,
  seccion: string,
  actualizadoEn: string | null,
) => ({
  seccion,
  actualizadoEn,
  ...formulario.encabezado,
  ...contenidoParaGuardar(formulario.contenido),
})

const recortado = (_: string, valor: unknown) => (typeof valor === 'string' ? valor.trim() : valor)
const claveDe = (f: FormularioDeSeccion) =>
  JSON.stringify(seccionParaGuardar(f, '', null), recortado)

// «Guardar cambios» se activa solo si lo que se guardaría difiere de lo guardado.
export function hayCambiosEnLaSeccion(
  original: FormularioDeSeccion,
  actual: FormularioDeSeccion,
): boolean {
  return claveDe(original) !== claveDe(actual)
}
