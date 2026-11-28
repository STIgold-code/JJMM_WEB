import { agregarFila, cambiarFila, moverFila, quitarFila } from './filas-editables'
import {
  type CifraDelFormulario,
  cifraNueva,
  type ContenidoDelFormulario,
  type OpcionDelFormulario,
  opcionNueva,
} from './formulario-de-seccion'
import type { Parrafo } from './texto-enriquecido'

// Cambios del contenido de una sección, como funciones puras que solo tocan el tipo al que
// pertenecen (un cambio de «Contáctanos» no hace nada sobre «Quiénes somos»).
type De<T extends ContenidoDelFormulario['tipo']> = Extract<ContenidoDelFormulario, { tipo: T }>
type Cambio = (contenido: ContenidoDelFormulario) => ContenidoDelFormulario

export const enServicios =
  (cambio: Partial<Omit<De<'servicios'>, 'tipo'>>): Cambio =>
  (c) =>
    c.tipo === 'servicios' ? { ...c, ...cambio } : c

export const enPlanes =
  (cambio: Partial<Omit<De<'planes'>, 'tipo'>>): Cambio =>
  (c) =>
    c.tipo === 'planes' ? { ...c, ...cambio } : c

export const enContacto =
  (cambio: Partial<Omit<De<'contacto'>, 'tipo' | 'opciones'>>): Cambio =>
  (c) =>
    c.tipo === 'contacto' ? { ...c, ...cambio } : c

export const conPresentacion =
  (presentacion: Parrafo[]): Cambio =>
  (c) =>
    c.tipo === 'quienes-somos' ? { ...c, presentacion } : c

const enCifras =
  (cambiar: (cifras: CifraDelFormulario[]) => CifraDelFormulario[]): Cambio =>
  (c) =>
    c.tipo === 'quienes-somos' ? { ...c, cifras: cambiar(c.cifras) } : c

const enOpciones =
  (cambiar: (opciones: OpcionDelFormulario[]) => OpcionDelFormulario[]): Cambio =>
  (c) =>
    c.tipo === 'contacto' ? { ...c, opciones: cambiar(c.opciones) } : c

export const CIFRAS = {
  agregar: enCifras((cifras) => agregarFila(cifras, cifraNueva)),
  quitar: (clave: number) => enCifras((cifras) => quitarFila(cifras, clave)),
  mover: (desde: number, hacia: number) => enCifras((cifras) => moverFila(cifras, desde, hacia)),
  cambiar: (clave: number, cambio: Partial<Omit<CifraDelFormulario, 'clave'>>) =>
    enCifras((cifras) => cambiarFila(cifras, clave, cambio)),
}

export const OPCIONES = {
  agregar: enOpciones((opciones) => agregarFila(opciones, opcionNueva)),
  quitar: (clave: number) => enOpciones((opciones) => quitarFila(opciones, clave)),
  mover: (desde: number, hacia: number) =>
    enOpciones((opciones) => moverFila(opciones, desde, hacia)),
  cambiar: (clave: number, texto: string) =>
    enOpciones((opciones) => cambiarFila(opciones, clave, { texto })),
}
