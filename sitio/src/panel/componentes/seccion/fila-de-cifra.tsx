'use client'

import { CIFRAS } from '../../dominio/cambios-de-seccion'
import type { CampoDeCifra, ErroresDeSeccion } from '../../dominio/errores-de-seccion'
import type { CifraDelFormulario } from '../../dominio/formulario-de-seccion'
import { LARGOS_DE_CIFRA } from '../../dominio/validacion-de-quienes-somos'
import { Campo } from '../comunes/campo'
import { AccionesDeFila } from './acciones-de-fila'
import type { CambiosDeSeccion } from './use-edicion-de-seccion'

export const idDeLaCifra = (clave: number) => `cifra-valor-${clave}`
const filaDe = (clave: number) => `cifra-${clave}`

interface Props {
  cifra: CifraDelFormulario
  indice: number
  total: number
  errores: ErroresDeSeccion
  cambios: CambiosDeSeccion
}

const ETIQUETAS: Readonly<Record<CampoDeCifra, string>> = {
  prefijo: 'Antes del número',
  valor: 'Número',
  sufijo: 'Después del número',
  descripcion: 'Descripción',
}

function Campos({ cifra, indice, errores, cambios }: Props) {
  const error = errores.cifra?.[indice]
  const campo = (nombre: CampoDeCifra) => (
    <Campo
      id={`cifra-${nombre}-${cifra.clave}`}
      etiqueta={ETIQUETAS[nombre]}
      required={nombre === 'valor' || nombre === 'descripcion'}
      inputMode={nombre === 'valor' ? 'numeric' : undefined}
      maxLength={LARGOS_DE_CIFRA[nombre]}
      error={error?.[nombre]}
      value={cifra[nombre]}
      onChange={(evento) =>
        cambios.fila(
          CIFRAS.cambiar(cifra.clave, { [nombre]: evento.target.value }),
          'cifra',
          indice,
        )
      }
    />
  )
  return (
    <div className="grid min-w-0 flex-1 basis-64 gap-3">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-3">
        {campo('prefijo')}
        {campo('valor')}
        {campo('sufijo')}
      </div>
      {campo('descripcion')}
    </div>
  )
}

// Una cifra de «Quiénes somos»: los textos antes y después del número, el número y su descripción.
export function FilaDeCifra(props: Props) {
  const { cifra, indice, total, cambios } = props
  return (
    <li
      data-fila={filaDe(cifra.clave)}
      className="flex flex-wrap items-start gap-3 border-b px-4 py-4 last:border-b-0"
    >
      <span className="mt-7 grid size-6 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
        {indice + 1}
      </span>
      <Campos {...props} />
      <AccionesDeFila
        nombre={`la cifra ${indice + 1}`}
        indice={indice}
        total={total}
        className="flex items-center gap-1 sm:mt-6 max-sm:w-full max-sm:justify-end"
        alMover={(desde, hacia, paso) => {
          cambios.pedirFoco(filaDe(cifra.clave), paso)
          cambios.lista(CIFRAS.mover(desde, hacia), 'cifras')
        }}
        alQuitar={() => cambios.lista(CIFRAS.quitar(cifra.clave), 'cifras')}
      />
    </li>
  )
}
