'use client'

import { TriangleAlert } from 'lucide-react'

import { CIFRAS } from '../../dominio/cambios-de-seccion'
import type { ErroresDeSeccion } from '../../dominio/errores-de-seccion'
import type { CifraDelFormulario } from '../../dominio/formulario-de-seccion'
import { MAXIMO_DE_CIFRAS } from '../../dominio/validacion-de-quienes-somos'
import { MensajeDeError } from '../comunes/mensaje-de-error'
import { useFocoDeListaEditable } from '../comunes/use-foco-de-lista-editable'
import { TarjetaDelPanel } from '../inicio/tarjeta-del-panel'
import { BotonAgregar } from './acciones-de-fila'
import { FilaDeCifra, idDeLaCifra } from './fila-de-cifra'
import type { CambiosDeSeccion } from './use-edicion-de-seccion'

interface Props {
  cifras: CifraDelFormulario[]
  errores: ErroresDeSeccion
  cambios: CambiosDeSeccion
}

const ID_DE_AGREGAR = 'seccion-agregar-cifra'

function Lista({ cifras, errores, cambios }: Props) {
  if (cifras.length === 0)
    return (
      <p className="px-5 py-5 text-sm text-muted-foreground">
        Sin cifras: la sección muestra solo la presentación.
      </p>
    )
  return (
    <ol aria-labelledby="titulo-cifras">
      {cifras.map((cifra, indice) => (
        <FilaDeCifra
          key={cifra.clave}
          cifra={cifra}
          indice={indice}
          total={cifras.length}
          errores={errores}
          cambios={cambios}
        />
      ))}
    </ol>
  )
}

// «Cifras»: los círculos de «Quiénes somos», en este orden (agregar, subir, bajar, quitar). Tras
// agregar una, el foco va a su número; tras quitar una, a «Agregar cifra».
export function CifrasDeLaSeccion(props: Props) {
  const { cifras, errores, cambios } = props
  useFocoDeListaEditable(
    cifras.map((c) => c.clave),
    idDeLaCifra,
    ID_DE_AGREGAR,
  )
  const agregar = (
    <BotonAgregar
      id={ID_DE_AGREGAR}
      texto="Agregar cifra"
      lleno={cifras.length >= MAXIMO_DE_CIFRAS}
      alPulsar={() => cambios.lista(CIFRAS.agregar, 'cifras')}
    />
  )
  return (
    <TarjetaDelPanel
      idDelTitulo="titulo-cifras"
      titulo="Cifras"
      bajada="Los círculos de la sección, en este orden."
      accion={agregar}
    >
      <p className="mx-5 mt-4 flex gap-2 rounded-md border border-pendiente-borde bg-pendiente-fondo px-3 py-2 text-[0.8125rem] text-pendiente">
        <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        Solo cifras reales y comprobables del estudio. No publiques cifras estimadas.
      </p>
      <Lista {...props} />
      {errores.cifras && (
        <div className="px-5 pb-4">
          <MensajeDeError id="seccion-cifras-error" texto={errores.cifras} />
        </div>
      )}
    </TarjetaDelPanel>
  )
}
