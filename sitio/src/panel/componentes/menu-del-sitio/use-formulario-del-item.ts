'use client'

import { useState } from 'react'

import type { TipoDeDestino } from '@/compartido/dominio/destino-de-enlace'

import type { AnclaDelInicio } from '../../dominio/anclas-del-inicio'
import type { ItemGuardado } from '../../dominio/menu-del-sitio'
import { type ErroresDelItem, erroresDelItem } from '../../dominio/validacion-del-menu-del-sitio'

export type FormularioDelItem = Omit<ItemGuardado, 'id'>

// Al cambiar el tipo, el destino empieza de nuevo: una sección se elige de la lista (la primera)
// y una página o un sitio se escriben.
function destinoDelTipo(tipo: TipoDeDestino, anclas: readonly AnclaDelInicio[]): string {
  const [primera] = anclas
  return tipo === 'seccion' && primera ? `#${primera.ancla}` : ''
}

const sinError =
  (campo: keyof ErroresDelItem) =>
  ({ [campo]: _, ...resto }: ErroresDelItem): ErroresDelItem =>
    resto

const firma = (item: FormularioDelItem) =>
  JSON.stringify({ ...item, etiqueta: item.etiqueta.trim(), imagen: item.imagen?.id ?? null })

// Estado del panel lateral de un ítem. «Listo» aplica las mismas reglas que el servidor
// (`erroresDelItem`) y, si pasan, entrega el ítem a la lista; nada se publica hasta «Guardar
// cambios». Tras un intento rechazado el foco va al primer campo con error.
export function useFormularioDelItem(
  inicial: FormularioDelItem,
  anclas: readonly AnclaDelInicio[],
  alListo: (item: FormularioDelItem) => void,
) {
  const [formulario, setFormulario] = useState(inicial)
  const [errores, setErrores] = useState<ErroresDelItem>({})
  const cambiar = <C extends keyof FormularioDelItem>(campo: C, valor: FormularioDelItem[C]) => {
    setFormulario((actual) => ({ ...actual, [campo]: valor }))
    if (campo === 'etiqueta') setErrores(sinError('etiqueta'))
    if (campo === 'destino') setErrores(sinError('destino'))
  }
  const cambiarTipo = (tipo: TipoDeDestino) => {
    setFormulario((actual) => ({ ...actual, tipo, destino: destinoDelTipo(tipo, anclas) }))
    setErrores(sinError('destino'))
  }
  const listo = () => {
    const nuevos = erroresDelItem(formulario, anclas)
    setErrores(nuevos)
    if (Object.keys(nuevos).length === 0)
      return alListo({
        ...formulario,
        etiqueta: formulario.etiqueta.trim(),
        destino: formulario.destino.trim(),
      })
    const campo = nuevos.etiqueta ? 'item-etiqueta' : 'item-destino'
    requestAnimationFrame(() => document.getElementById(campo)?.focus())
  }
  return {
    formulario,
    errores,
    sucio: firma(formulario) !== firma(inicial),
    cambiar,
    cambiarTipo,
    listo,
  }
}
