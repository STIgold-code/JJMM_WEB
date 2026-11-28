import type { PaginaDeInicio } from '@/payload-types'

import type { EnlaceASeccion } from '../dominio/nota-del-ancla'
import {
  type ContenidoGuardado,
  esTipoEditable,
  type SeccionParaEditar,
} from '../dominio/seccion-del-inicio'
import { leerTextoEnriquecido } from '../dominio/texto-enriquecido'
import { aImagenElegida, type SeccionDePayload } from './bloque-de-carrusel-payload'

// Traducción de los bloques de la página de inicio (`depth: 1`: las imágenes pobladas para sus
// miniaturas) a las secciones que edita el panel.
type Bloque<T extends SeccionDePayload['blockType']> = Extract<SeccionDePayload, { blockType: T }>

const textoONulo = (valor: string | null | undefined): string | null => valor ?? null

function deContacto(bloque: Bloque<'contacto'>): ContenidoGuardado {
  // Un grupo que nunca se guardó puede llegar vacío.
  const formulario: Partial<Bloque<'contacto'>['formulario']> = bloque.formulario ?? {}
  const canales = bloque.canales ?? {}
  return {
    tipo: 'contacto',
    formulario: {
      titulo: formulario.titulo ?? '',
      texto: textoONulo(formulario.texto),
      textoDelBoton: formulario.textoDelBoton ?? '',
      opciones: (formulario.opcionesDeServicio ?? []).map((opcion) => opcion.texto),
    },
    canales: {
      comoLlegar: textoONulo(canales.comoLlegar),
      botonDelMapa: textoONulo(canales.botonDelMapa),
      fotoDelMapa: aImagenElegida(canales.fotoDelMapa),
    },
  }
}

function deQuienesSomos(bloque: Bloque<'quienes-somos'>): ContenidoGuardado {
  return {
    tipo: 'quienes-somos',
    cifras: (bloque.cifras ?? []).map((cifra) => ({
      prefijo: textoONulo(cifra.prefijo),
      valor: cifra.valor,
      sufijo: textoONulo(cifra.sufijo),
      descripcion: cifra.descripcion,
    })),
    presentacion: leerTextoEnriquecido(bloque.presentacion),
  }
}

function contenidoDe(bloque: SeccionDePayload): ContenidoGuardado | null {
  switch (bloque.blockType) {
    case 'quienes-somos':
      return deQuienesSomos(bloque)
    case 'servicios':
      return {
        tipo: 'servicios',
        imagenDeLaRueda: aImagenElegida(bloque.imagenDeLaRueda),
        textoDelBoton: bloque.textoDelBoton,
      }
    case 'planes':
      return {
        tipo: 'planes',
        encabezadoDeCaracteristicas: bloque.encabezadoDeCaracteristicas,
        textoDelBoton: bloque.textoDelBoton,
        notaAlPie: textoONulo(bloque.notaAlPie),
      }
    case 'contacto':
      return deContacto(bloque)
    case 'por-que-elegirnos':
    case 'clientes':
      return { tipo: bloque.blockType }
    default:
      return null
  }
}

// `null` si la sección no se edita con este formulario (el carrusel, un tipo desconocido) o no
// tiene id.
export function aSeccionParaEditar(
  bloque: SeccionDePayload,
  actualizadoEn: string,
): SeccionParaEditar | null {
  if (!esTipoEditable(bloque.blockType) || typeof bloque.id !== 'string') return null
  const contenido = contenidoDe(bloque)
  if (!contenido || !('titulo' in bloque)) return null
  return {
    id: bloque.id,
    actualizadoEn,
    encabezado: {
      titulo: bloque.titulo,
      bajada: textoONulo(bloque.bajada),
      ancla: textoONulo(bloque.ancla),
    },
    contenido,
  }
}

// Ancla de una sección (texto del bloque; el carrusel no tiene), sin espacios a los lados.
export function anclaDe(bloque: SeccionDePayload): string {
  return 'ancla' in bloque && typeof bloque.ancla === 'string' ? bloque.ancla.trim() : ''
}

type ItemDelMenu = { etiqueta: string; tipo: string; destino?: string | null }

// Los ítems del menú que llevan a una sección y los botones del carrusel que hacen lo mismo.
export function enlacesASecciones(
  items: readonly ItemDelMenu[],
  secciones: NonNullable<PaginaDeInicio['secciones']>,
): EnlaceASeccion[] {
  const delMenu = items.flatMap((item) =>
    item.tipo === 'seccion' && item.destino
      ? [{ texto: item.etiqueta, destino: item.destino, origen: 'menu' as const }]
      : [],
  )
  const botones = secciones.flatMap((seccion) =>
    seccion.blockType === 'carrusel-de-portadas'
      ? (seccion.portadas ?? []).flatMap((portada) =>
          (portada.acciones ?? []).flatMap((accion) =>
            accion.tipo === 'seccion' && accion.destino
              ? [{ texto: accion.etiqueta, destino: accion.destino, origen: 'boton' as const }]
              : [],
          ),
        )
      : [],
  )
  return [...delMenu, ...botones]
}
