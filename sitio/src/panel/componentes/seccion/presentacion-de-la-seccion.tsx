'use client'

import { TriangleAlert } from 'lucide-react'

import { conPresentacion } from '../../dominio/cambios-de-seccion'
import type { ErroresDeSeccion } from '../../dominio/errores-de-seccion'
import { AVISO_PRESENTACION_NO_EDITABLE } from '../../dominio/seccion-del-inicio'
import type { Parrafo } from '../../dominio/texto-enriquecido'
import { MensajeDeError } from '../comunes/mensaje-de-error'
import { TarjetaDelPanel } from '../inicio/tarjeta-del-panel'
import { EditorDePresentacion } from './editor-de-presentacion'
import type { CambiosDeSeccion } from './use-edicion-de-seccion'

interface Props {
  // Nula: la guardada tiene algo que el panel no sabe escribir; no se ofrece el editor y se
  // conserva tal cual al guardar el resto de la sección.
  presentacion: Parrafo[] | null
  // Cambia al descartar: el editor vuelve a lo guardado.
  reinicio: number
  errores: ErroresDeSeccion
  cambios: CambiosDeSeccion
}

function NoEditable() {
  return (
    <p
      role="status"
      className="flex gap-2 rounded-md border border-pendiente-borde bg-pendiente-fondo px-3 py-2 text-sm text-pendiente"
    >
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {AVISO_PRESENTACION_NO_EDITABLE}
    </p>
  )
}

// «Presentación»: párrafos con partes resaltadas (negrita), lo que el sitio dibuja del campo.
export function PresentacionDeLaSeccion({ presentacion, reinicio, errores, cambios }: Props) {
  return (
    <TarjetaDelPanel
      idDelTitulo="presentacion-etq"
      titulo="Presentación"
      bajada="Selecciona una parte y pulsa «Resaltar» para que se vea en azul y en negrita."
    >
      <div className="grid gap-2 px-5 py-5">
        {presentacion === null ? (
          <NoEditable />
        ) : (
          <EditorDePresentacion
            key={reinicio}
            valor={presentacion}
            alCambiar={(parrafos) => cambios.contenido(conPresentacion(parrafos), ['presentacion'])}
            idDeLaEtiqueta="presentacion-etq"
            error={errores.presentacion}
            idDelError="seccion-presentacion-error"
          />
        )}
        {errores.presentacion && (
          <MensajeDeError id="seccion-presentacion-error" texto={errores.presentacion} />
        )}
      </div>
    </TarjetaDelPanel>
  )
}
