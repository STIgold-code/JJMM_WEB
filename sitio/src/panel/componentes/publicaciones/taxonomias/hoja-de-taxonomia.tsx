'use client'

import { guardarLaTaxonomia } from '../../../acciones/taxonomias'
import type { ErroresDeTaxonomia, TipoDeTaxonomia } from '../../../dominio/taxonomias'
import { HojaDeEdicion } from '../../comunes/hoja-de-edicion'
import { useFormularioEnHoja } from '../../comunes/use-formulario-en-hoja'
import { CamposDeTaxonomia, type FormularioDeTaxonomia } from './campos-de-taxonomia'
import { EliminarTaxonomia, NOMBRE_DEL_TIPO, type TaxonomiaConUso } from './eliminar-taxonomia'

export type { TaxonomiaConUso }

interface Props {
  tipo: TipoDeTaxonomia
  // `null`: una nueva.
  actual: TaxonomiaConUso | null
  puedeEliminar: boolean
  alCerrar: () => void
}

const hayCambios = (a: FormularioDeTaxonomia, b: FormularioDeTaxonomia) =>
  a.nombre.trim() !== b.nombre.trim() || a.slug.trim() !== b.slug.trim() || a.color !== b.color

const formularioInicial = (actual: TaxonomiaConUso | null): FormularioDeTaxonomia =>
  actual
    ? { nombre: actual.nombre, slug: actual.slug, slugManual: true, color: actual.color }
    : { nombre: '', slug: '', slugManual: false, color: 'azul' }

const DESCRIPCIONES = {
  categoria: 'Cada publicación tiene una categoría.',
  etiqueta: 'Una publicación puede tener varias etiquetas.',
} as const

// Panel lateral para crear o editar una categoría o etiqueta, con «Eliminar» para el administrador.
export function HojaDeTaxonomia({ tipo, actual, puedeEliminar, alCerrar }: Props) {
  const { formulario, errores, guardando, sucio, guardar, cambiar } = useFormularioEnHoja<
    FormularioDeTaxonomia,
    ErroresDeTaxonomia
  >({
    inicial: formularioInicial(actual),
    hayCambios,
    guardarEnServidor: ({ nombre, slug, color }) =>
      guardarLaTaxonomia(tipo, actual?.id ?? null, { nombre, slug, color }),
    alGuardar: alCerrar,
  })
  const eliminar =
    actual && puedeEliminar ? (
      <EliminarTaxonomia tipo={tipo} actual={actual} alEliminar={alCerrar} />
    ) : undefined
  return (
    <HojaDeEdicion
      abierta
      alCerrar={alCerrar}
      titulo={`${actual ? 'Editar' : 'Nueva'} ${NOMBRE_DEL_TIPO[tipo]}`}
      descripcion={DESCRIPCIONES[tipo]}
      sucio={sucio}
      guardando={guardando}
      textoDeGuardar="Guardar"
      alGuardar={guardar}
      eliminar={eliminar}
    >
      <CamposDeTaxonomia
        tipo={tipo}
        formulario={formulario}
        errores={errores}
        existente={actual !== null}
        cambiar={cambiar}
      />
    </HojaDeEdicion>
  )
}
