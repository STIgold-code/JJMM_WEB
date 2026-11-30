'use client'

import { useState, useTransition } from 'react'

import { crearLaTaxonomiaDesdeElEditor } from '../../acciones/taxonomias'
import { type EtiquetaDelPanel, mismoNombre, type TipoDeTaxonomia } from '../../dominio/taxonomias'
import { avisarError, avisarExito } from '../mensajes/avisos'

const AVISOS = {
  categoria: { nueva: 'Categoría', detalle: 'Quedó elegida para esta publicación.' },
  etiqueta: { nueva: 'Etiqueta', detalle: 'Su color se cambia en Categorías y etiquetas.' },
}

// Elegir por nombre una categoría o etiqueta existente, o crearla en el servidor sin salir de la
// publicación. La lista crece con lo creado.
export function useAltaEnLinea(tipo: TipoDeTaxonomia, iniciales: readonly EtiquetaDelPanel[]) {
  const [lista, setLista] = useState(iniciales)
  const [creando, iniciar] = useTransition()

  const usar = (nombre: string, alElegir: (elegida: EtiquetaDelPanel) => void) => {
    const limpio = nombre.trim()
    if (!limpio) return
    const existente = lista.find((t) => mismoNombre(t.nombre, limpio))
    if (existente) return alElegir(existente)
    iniciar(async () => {
      const resultado = await crearLaTaxonomiaDesdeElEditor(tipo, limpio)
      if (!resultado.ok) return avisarError(resultado.error)
      const { taxonomia } = resultado
      setLista((actual) =>
        actual.some((t) => t.id === taxonomia.id) ? actual : [...actual, taxonomia],
      )
      if (resultado.creada)
        avisarExito({
          titulo: `${AVISOS[tipo].nueva} «${taxonomia.nombre}» creada`,
          detalle: AVISOS[tipo].detalle,
        })
      alElegir(taxonomia)
    })
  }

  return { lista, creando, usar }
}
