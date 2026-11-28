'use client'

import { Plus, Trash2 } from 'lucide-react'

import {
  LARGOS_DEL_ESTUDIO,
  MAXIMO_DE_REDES,
  nombreDeLaRed,
  OPCIONES_DE_REDES,
} from '../../dominio/datos-del-estudio'
import type { RedDelFormulario } from '../../dominio/formulario-del-estudio'
import { Campo } from '../comunes/campo'
import { BotonesDeOrden } from '../comunes/controles-de-orden'
import { MensajeDeError } from '../comunes/mensaje-de-error'
import { Selector } from '../comunes/selector'
import { useFocoDeListaEditable } from '../comunes/use-foco-de-lista-editable'
import { TarjetaDelPanel } from '../inicio/tarjeta-del-panel'
import { Button } from '../ui/button'
import type { PropsDeSeccionDelEstudio } from './use-edicion-del-estudio'

const ID_DE_AGREGAR = 'estudio-agregar-red'
const idDeLaRed = (clave: number) => `estudio-red-${clave}`

interface PropsDeFila extends Pick<PropsDeSeccionDelEstudio, 'cambios'> {
  red: RedDelFormulario
  indice: number
  total: number
  errores?: { red?: string; url?: string }
}

function Acciones({ red, indice, total, cambios }: PropsDeFila) {
  const nombre = nombreDeLaRed(red.red)
  return (
    <div className="flex items-center gap-1 self-end max-sm:w-full max-sm:justify-end">
      <BotonesDeOrden
        nombre={`esta red (${nombre})`}
        indice={indice}
        total={total}
        alMover={cambios.moverRed}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={`Quitar ${nombre}`}
        onClick={() => cambios.quitarRed(red.clave)}
      >
        <Trash2 aria-hidden="true" />
      </Button>
    </div>
  )
}

function FilaDeRed(props: PropsDeFila) {
  const { red, indice, errores, cambios } = props
  return (
    <li
      data-fila={`red-${red.clave}`}
      className="flex flex-wrap items-start gap-x-3 gap-y-2 border-b px-4 py-3 last:border-b-0"
    >
      <span className="mt-8 grid size-6 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold text-muted-foreground max-sm:hidden">
        {indice + 1}
      </span>
      <div className="grid min-w-0 flex-1 basis-64 grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-[minmax(8rem,0.5fr)_minmax(0,1.5fr)]">
        <Selector
          id={idDeLaRed(red.clave)}
          etiqueta="Red"
          valor={red.red}
          opciones={OPCIONES_DE_REDES}
          error={errores?.red}
          alCambiar={(valor) => cambios.cambiarRed(red.clave, { red: valor })}
        />
        <Campo
          id={`estudio-red-url-${red.clave}`}
          etiqueta="Dirección"
          type="url"
          inputMode="url"
          placeholder="https://"
          required
          maxLength={LARGOS_DEL_ESTUDIO.url}
          value={red.url}
          error={errores?.url}
          onChange={(evento) => cambios.cambiarRed(red.clave, { url: evento.target.value })}
        />
      </div>
      <Acciones {...props} />
    </li>
  )
}

function AgregarRed({ lleno, alPulsar }: { lleno: boolean; alPulsar: () => void }) {
  return (
    <Button
      id={ID_DE_AGREGAR}
      type="button"
      variant="outline"
      size="sm"
      className="bg-card"
      disabled={lleno}
      onClick={alPulsar}
    >
      <Plus aria-hidden="true" />
      Agregar red
    </Button>
  )
}

// «Redes sociales»: los íconos de la barra superior, en este orden (agregar, subir, bajar,
// quitar). Una red por cada opción de la global.
export function RedesDelEstudio({ formulario, errores, cambios }: PropsDeSeccionDelEstudio) {
  const { redes } = formulario
  useFocoDeListaEditable(
    redes.map((r) => r.clave),
    idDeLaRed,
    ID_DE_AGREGAR,
  )
  return (
    <TarjetaDelPanel
      idDelTitulo="titulo-redes"
      titulo="Redes sociales"
      bajada="Los íconos de la barra superior, en este orden."
      accion={<AgregarRed lleno={redes.length >= MAXIMO_DE_REDES} alPulsar={cambios.agregarRed} />}
    >
      {redes.length === 0 ? (
        <p className="px-5 py-5 text-sm text-muted-foreground">
          Sin redes: la barra superior no muestra íconos.
        </p>
      ) : (
        <ol aria-labelledby="titulo-redes">
          {redes.map((red, indice) => (
            <FilaDeRed
              key={red.clave}
              red={red}
              indice={indice}
              total={redes.length}
              errores={errores.red?.[indice]}
              cambios={cambios}
            />
          ))}
        </ol>
      )}
      {errores.redes && (
        <div className="px-5 pb-4">
          <MensajeDeError id="estudio-redes-error" texto={errores.redes} />
        </div>
      )}
    </TarjetaDelPanel>
  )
}
