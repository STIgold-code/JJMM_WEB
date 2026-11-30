'use client'

import { Trash2 } from 'lucide-react'
import { useState, useTransition } from 'react'

import { eliminarLaTaxonomia } from '../../../acciones/taxonomias'
import type { ConUso } from '../../../aplicacion/consultar-taxonomias'
import {
  type EtiquetaDelPanel,
  motivoParaNoEliminarCategoria,
  rutaPublica,
  textoDePublicaciones,
  type TipoDeTaxonomia,
} from '../../../dominio/taxonomias'
import { Confirmacion } from '../../comunes/confirmacion'
import { avisarResultado } from '../../mensajes/avisos'
import { Button } from '../../ui/button'

export type TaxonomiaConUso = EtiquetaDelPanel & ConUso

interface Props {
  tipo: TipoDeTaxonomia
  actual: TaxonomiaConUso
  alEliminar: () => void
}

export const NOMBRE_DEL_TIPO = { categoria: 'categoría', etiqueta: 'etiqueta' } as const

// Una etiqueta en uso se quita de sus publicaciones; una categoría en uso no se elimina.
const textoDelBorrado = (tipo: TipoDeTaxonomia, actual: TaxonomiaConUso) =>
  tipo === 'etiqueta' && actual.publicaciones > 0
    ? `Se quita de ${textoDePublicaciones(actual.publicaciones)}, que siguen como están, y su página ${rutaPublica(tipo, actual.slug)} deja de existir.`
    : 'Su página del blog deja de existir. No se puede deshacer.'

function useEliminar({ tipo, actual, alEliminar }: Props) {
  const [abierta, setAbierta] = useState(false)
  const [eliminando, iniciar] = useTransition()
  const confirmar = () =>
    iniciar(async () => {
      const resultado = await eliminarLaTaxonomia(tipo, actual.id)
      avisarResultado(resultado)
      setAbierta(false)
      if (resultado.ok) alEliminar()
    })
  return { abierta, setAbierta, eliminando, confirmar }
}

// «Eliminar» del panel lateral, solo para el administrador (la acción lo vuelve a comprobar). Con
// una categoría en uso el botón queda deshabilitado y dice por qué (el servidor también lo bloquea).
export function EliminarTaxonomia(props: Props) {
  const { tipo, actual } = props
  const { abierta, setAbierta, eliminando, confirmar } = useEliminar(props)
  const motivo = tipo === 'categoria' ? motivoParaNoEliminarCategoria(actual.publicaciones) : null
  return (
    <div className="grid w-full justify-items-start gap-1">
      <Button
        type="button"
        variant="outline"
        disabled={motivo !== null}
        aria-describedby={motivo ? 'tax-eliminar-motivo' : undefined}
        onClick={() => setAbierta(true)}
        className="border-destructive/40 bg-card text-destructive hover:bg-error-fondo hover:text-destructive"
      >
        <Trash2 aria-hidden="true" />
        Eliminar
      </Button>
      {motivo && (
        <p id="tax-eliminar-motivo" className="text-[0.8125rem] text-muted-foreground">
          {motivo}
        </p>
      )}
      <Confirmacion
        abierta={abierta}
        titulo={`¿Eliminar «${actual.nombre}»?`}
        texto={textoDelBorrado(tipo, actual)}
        accion={eliminando ? 'Eliminando…' : `Eliminar ${NOMBRE_DEL_TIPO[tipo]}`}
        ocupada={eliminando}
        alConfirmar={confirmar}
        alCerrar={() => setAbierta(false)}
      />
    </div>
  )
}
