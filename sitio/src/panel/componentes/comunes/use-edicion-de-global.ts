'use client'

import { useState } from 'react'

import type { EstadoDelGuardadoDeGlobal } from '../../aplicacion/escritura-de-globales'
import { useEdicionEnPagina } from './use-edicion-en-pagina'

interface Opciones<F, E> {
  guardado: F
  // `updatedAt` de la global que se cargó (`null`: nunca se guardó).
  version: string | null
  hayCambios: (original: F, actual: F) => boolean
  // La acción de servidor, con la versión que el formulario conoce.
  guardarEnServidor: (
    formulario: F,
    version: string | null,
  ) => Promise<EstadoDelGuardadoDeGlobal<E>>
}

type ErroresDeGlobal = { general?: string; desactualizada?: true }

// Edición en una página de una global que se guarda entera (datos del estudio, menú del sitio):
// la de `useEdicionEnPagina` más la versión de la global. Cada guardado manda la versión que el
// formulario conoce y, si sale bien, se queda con la nueva; si otra persona guardó mientras tanto,
// el servidor no escribe y `desactualizada` pide recargar. `raiz` (una ref) va aparte.
export function useEdicionDeGlobal<F, E extends ErroresDeGlobal>(opciones: Opciones<F, E>) {
  const [version, setVersion] = useState(opciones.version)
  const { raiz, edicion } = useEdicionEnPagina<F, E>({
    guardado: opciones.guardado,
    hayCambios: opciones.hayCambios,
    guardarEnServidor: async (formulario) => {
      const estado = await opciones.guardarEnServidor(formulario, version)
      if (estado.estado === 'guardado') setVersion(estado.actualizadoEn)
      return estado
    },
  })
  return { raiz, edicion, desactualizada: edicion.errores.desactualizada === true }
}
