import type { CollectionConfig, FieldHook } from 'payload'

import { ACCESO_DE_CONTENIDO } from '@/compartido/infraestructura/acceso'
import { comoTexto, leerCampo } from '@/compartido/infraestructura/campos/validaciones'
import { GRUPOS_DEL_PANEL } from '@/compartido/infraestructura/panel/grupos-del-panel'

import {
  clavePorPalabra,
  errorDePalabra,
  errorDeTermino,
  LARGO_DE_PALABRA,
  LARGO_DE_TERMINO,
  limpiarPalabra,
  limpiarTermino,
} from '../dominio/equivalencia'

// Adaptadores de las reglas de `dominio/equivalencia.ts` a Payload. Un `validate` propio
// reemplaza al de `required`: las reglas ya rechazan el campo vacío.
const sinTexto = (valor: unknown): string => (typeof valor === 'string' ? valor : '')

export const validarPalabra = (valor: unknown): true | string =>
  errorDePalabra(limpiarPalabra(sinTexto(valor))) ?? true

export const validarTermino = (valor: unknown): true | string =>
  errorDeTermino(limpiarTermino(sinTexto(valor))) ?? true

const guardarPalabraLimpia: FieldHook = ({ value }) =>
  typeof value === 'string' ? limpiarPalabra(value) : value

const guardarTerminoLimpio: FieldHook = ({ value }) =>
  typeof value === 'string' ? limpiarTermino(value) : value

// La forma sin acentos ni mayúsculas de la palabra, la que hace única a cada equivalencia
// («Celulár» y «celular» chocan en el índice). Sale siempre de la palabra: nunca se escribe a mano.
export const calcularPalabraNormalizada: FieldHook = ({ siblingData, originalDoc }) => {
  const palabra = comoTexto(leerCampo(siblingData, 'palabra') ?? leerCampo(originalDoc, 'palabra'))
  return clavePorPalabra(palabra)
}

// Equivalencias del buscador del código de producto SUNAT (/blog/herramientas/…): una palabra de
// uso diario y el término con que el catálogo registra ese producto.
export const coleccionEquivalenciasDeProducto: CollectionConfig = {
  slug: 'equivalencias-de-producto',
  labels: { singular: 'Equivalencia de producto', plural: 'Equivalencias de producto' },
  typescript: { interface: 'EquivalenciaDeProducto' },
  admin: {
    useAsTitle: 'palabra',
    defaultColumns: ['palabra', 'termino'],
    listSearchableFields: ['palabra', 'termino'],
    group: GRUPOS_DEL_PANEL.blog,
    description:
      'Palabras de uso diario («gaseosa») unidas al término con que el catálogo de SUNAT registra ese producto («refrescos»). Las usa el buscador del código de producto.',
  },
  defaultSort: 'palabra',
  access: ACCESO_DE_CONTENIDO,
  fields: [
    {
      name: 'palabra',
      label: 'Palabra de uso diario',
      type: 'text',
      required: true,
      maxLength: LARGO_DE_PALABRA.maximo,
      validate: validarPalabra,
      hooks: { beforeValidate: [guardarPalabraLimpia] },
      admin: {
        description: 'Como la escribe la gente, por ejemplo «gaseosa». Se guarda en minúsculas.',
      },
    },
    {
      name: 'termino',
      label: 'Término del catálogo',
      type: 'text',
      required: true,
      maxLength: LARGO_DE_TERMINO.maximo,
      validate: validarTermino,
      hooks: { beforeValidate: [guardarTerminoLimpio] },
      admin: { description: 'Como lo registra el catálogo, por ejemplo «refrescos».' },
    },
    {
      name: 'palabraNormalizada',
      type: 'text',
      unique: true,
      admin: { hidden: true },
      hooks: { beforeChange: [calcularPalabraNormalizada] },
    },
  ],
}
