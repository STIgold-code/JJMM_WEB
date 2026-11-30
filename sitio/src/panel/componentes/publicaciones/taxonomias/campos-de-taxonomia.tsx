'use client'

import { generarSlug } from '@/compartido/dominio/slug'

import {
  COLORES_DE_ETIQUETA,
  type ColorDeEtiqueta,
  type ErroresDeTaxonomia,
  NOMBRES_DE_COLOR,
  rutaPublica,
  type TipoDeTaxonomia,
} from '../../../dominio/taxonomias'
import { Campo } from '../../comunes/campo'
import { ChipDeEtiqueta } from '../chip-de-etiqueta'

export interface FormularioDeTaxonomia {
  nombre: string
  slug: string
  // La dirección se cambió a mano y ya no sigue al nombre.
  slugManual: boolean
  color: ColorDeEtiqueta
}

interface Props {
  tipo: TipoDeTaxonomia
  formulario: FormularioDeTaxonomia
  errores: ErroresDeTaxonomia
  // Ya existe: cambiar la dirección rompe los enlaces que se compartieron.
  existente: boolean
  cambiar: <C extends keyof FormularioDeTaxonomia>(
    campo: C,
    valor: FormularioDeTaxonomia[C],
  ) => void
}

function Colores({
  valor,
  alCambiar,
}: {
  valor: ColorDeEtiqueta
  alCambiar: (color: ColorDeEtiqueta) => void
}) {
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1 text-sm font-semibold">Color</legend>
      <div className="flex flex-wrap gap-2">
        {COLORES_DE_ETIQUETA.map((color) => (
          <label
            key={color}
            className="cursor-pointer rounded-full p-0.5 has-checked:ring-2 has-checked:ring-ring has-focus-visible:ring-2 has-focus-visible:ring-ring/60"
          >
            <input
              type="radio"
              name="tax-color"
              value={color}
              checked={valor === color}
              onChange={() => alCambiar(color)}
              className="sr-only"
            />
            <ChipDeEtiqueta color={color}>{NOMBRES_DE_COLOR[color]}</ChipDeEtiqueta>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

// Nombre, dirección (sale del nombre hasta que se cambia a mano) y, en una etiqueta, el color de la
// lista cerrada de la colección.
export function CamposDeTaxonomia({ tipo, formulario, errores, existente, cambiar }: Props) {
  const ruta = rutaPublica(tipo, formulario.slug || 'se-genera-del-nombre')
  return (
    <>
      <Campo
        id="tax-nombre"
        etiqueta="Nombre"
        value={formulario.nombre}
        onChange={(evento) => {
          cambiar('nombre', evento.target.value)
          if (!formulario.slugManual) cambiar('slug', generarSlug(evento.target.value))
        }}
        error={errores.nombre}
      />
      <Campo
        id="tax-slug"
        etiqueta="Dirección"
        value={formulario.slug}
        onChange={(evento) => {
          cambiar('slug', evento.target.value)
          cambiar('slugManual', true)
        }}
        ayuda={
          existente
            ? `Su página es ${ruta}. Si la cambias, los enlaces que ya compartiste dejan de funcionar: las redirecciones del sitio solo cubren las direcciones del sitio anterior.`
            : `Sale del nombre. Su página será ${ruta}.`
        }
        error={errores.slug}
      />
      {tipo === 'etiqueta' && (
        <Colores valor={formulario.color} alCambiar={(color) => cambiar('color', color)} />
      )}
    </>
  )
}
