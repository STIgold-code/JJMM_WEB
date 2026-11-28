'use client'

import { OPCIONES } from '../../dominio/cambios-de-seccion'
import type { ErroresDeSeccion } from '../../dominio/errores-de-seccion'
import type { OpcionDelFormulario } from '../../dominio/formulario-de-seccion'
import { LARGOS_DE_CONTACTO, MAXIMO_DE_OPCIONES } from '../../dominio/validacion-de-contacto'
import { Campo, CLASE_DE_AYUDA } from '../comunes/campo'
import { MensajeDeError } from '../comunes/mensaje-de-error'
import { useFocoDeListaEditable } from '../comunes/use-foco-de-lista-editable'
import { AccionesDeFila, BotonAgregar } from './acciones-de-fila'
import type { CambiosDeSeccion } from './use-edicion-de-seccion'

interface Props {
  opciones: OpcionDelFormulario[]
  errores: ErroresDeSeccion
  cambios: CambiosDeSeccion
}

const ID_DE_AGREGAR = 'seccion-agregar-opcion'
const idDeLaOpcion = (clave: number) => `opcion-${clave}`
const filaDe = (clave: number) => `opcion-fila-${clave}`

interface PropsDeFila extends Omit<Props, 'opciones'> {
  opcion: OpcionDelFormulario
  indice: number
  total: number
}

function FilaDeOpcion({ opcion, indice, total, errores, cambios }: PropsDeFila) {
  return (
    <li
      data-fila={filaDe(opcion.clave)}
      className="flex flex-wrap items-start gap-x-3 gap-y-2 border-b px-4 py-3 last:border-b-0"
    >
      <span className="mt-2 grid size-6 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
        {indice + 1}
      </span>
      <Campo
        id={idDeLaOpcion(opcion.clave)}
        etiqueta={`Opción ${indice + 1}`}
        className="grid min-w-0 flex-1 basis-48 gap-[0.4rem] [&>label]:sr-only"
        required
        maxLength={LARGOS_DE_CONTACTO.opcion}
        error={errores.opcion?.[indice]}
        value={opcion.texto}
        onChange={(evento) =>
          cambios.fila(OPCIONES.cambiar(opcion.clave, evento.target.value), 'opcion', indice)
        }
      />
      <AccionesDeFila
        nombre={`la opción ${indice + 1}`}
        indice={indice}
        total={total}
        // El bloque exige al menos una opción.
        puedeQuitar={total > 1}
        alMover={(desde, hacia, paso) => {
          cambios.pedirFoco(filaDe(opcion.clave), paso)
          cambios.lista(OPCIONES.mover(desde, hacia), 'opciones')
        }}
        alQuitar={() => cambios.lista(OPCIONES.quitar(opcion.clave), 'opciones')}
      />
    </li>
  )
}

// Opciones de «¿Qué necesitas?», en este orden; debe quedar al menos una.
export function OpcionesDelFormulario({ opciones, errores, cambios }: Props) {
  useFocoDeListaEditable(
    opciones.map((o) => o.clave),
    idDeLaOpcion,
    ID_DE_AGREGAR,
  )
  return (
    <div className="grid gap-2 border-t pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2 px-5">
        <span id="opciones-etq" className="text-sm font-semibold">
          Opciones de «¿Qué necesitas?»
        </span>
        <BotonAgregar
          id={ID_DE_AGREGAR}
          texto="Agregar opción"
          lleno={opciones.length >= MAXIMO_DE_OPCIONES}
          alPulsar={() => cambios.lista(OPCIONES.agregar, 'opciones')}
        />
      </div>
      <ol aria-labelledby="opciones-etq">
        {opciones.map((opcion, indice) => (
          <FilaDeOpcion
            key={opcion.clave}
            opcion={opcion}
            indice={indice}
            total={opciones.length}
            errores={errores}
            cambios={cambios}
          />
        ))}
      </ol>
      <Pie error={errores.opciones} />
    </div>
  )
}

function Pie({ error }: { error?: string }) {
  return (
    <div className="grid gap-1 px-5 pb-4">
      {error && <MensajeDeError id="seccion-opciones-error" texto={error} />}
      <p className={CLASE_DE_AYUDA}>
        Debe quedar al menos una. Cambiarlas no modifica los mensajes que ya llegaron.
      </p>
    </div>
  )
}
