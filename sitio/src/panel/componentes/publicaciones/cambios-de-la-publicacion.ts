'use client'

import type { ErroresDePublicacion } from '../../dominio/envio-de-publicacion'
import {
  conSlugManual,
  conTitulo,
  type FormularioDePublicacion,
} from '../../dominio/formulario-de-publicacion'
import type { Edicion } from './use-edicion-de-publicacion'

// Cambiar un campo borra su error (los errores se nombran como los campos del formulario).
function sinError(errores: ErroresDePublicacion, campo: string): ErroresDePublicacion {
  if (!(campo in errores)) return errores
  const copia = { ...errores }
  Reflect.deleteProperty(copia, campo)
  return copia
}

export function cambiosDeLaPublicacion({
  setFormulario,
  setErrores,
}: Pick<Edicion, 'setFormulario' | 'setErrores'>) {
  const cambiar = <C extends keyof FormularioDePublicacion>(
    campo: C,
    valor: FormularioDePublicacion[C],
  ) => {
    setFormulario((actual) => ({ ...actual, [campo]: valor }))
    setErrores((actuales) => sinError(actuales, campo))
  }
  return {
    cambiar,
    // La dirección sale del título hasta que se cambia a mano.
    cambiarTitulo: (titulo: string) => {
      setFormulario((actual) => conTitulo(actual, titulo))
      setErrores((actuales) => sinError(sinError(actuales, 'titulo'), 'slug'))
    },
    cambiarSlug: (slug: string) => {
      setFormulario((actual) => conSlugManual(actual, slug))
      setErrores((actuales) => sinError(actuales, 'slug'))
    },
  }
}

export type Cambios = ReturnType<typeof cambiosDeLaPublicacion>
