'use client'

import { Bold, ImagePlus, Italic, Link2, List, ListOrdered, TextQuote } from 'lucide-react'

import { DialogoDeBiblioteca } from '../../comunes/dialogo-de-biblioteca'
import { BotonDeFormato } from './boton-de-formato'
import type { TipoDeBloque } from './comandos-del-editor'
import type { EstadoDeLaSeleccion } from './estado-de-la-seleccion'
import type { useAccionesDeLaBarra } from './use-acciones-de-la-barra'

export interface PropsDeGrupo {
  seleccion: EstadoDeLaSeleccion
  accion: ReturnType<typeof useAccionesDeLaBarra>
}

// Solo los estilos que dibuja el artículo del sitio: su título ya es el h1.
const ESTILOS: readonly { valor: TipoDeBloque; texto: string }[] = [
  { valor: 'parrafo', texto: 'Párrafo' },
  { valor: 'h2', texto: 'Título' },
  { valor: 'h3', texto: 'Subtítulo' },
]

export function EstiloDelParrafo({ id, seleccion, accion }: PropsDeGrupo & { id: string }) {
  return (
    <>
      <label htmlFor={id} className="sr-only">
        Estilo del párrafo
      </label>
      <select
        id={id}
        value={seleccion.bloque}
        onChange={(evento) => {
          const elegido = ESTILOS.find((e) => e.valor === evento.target.value)
          if (elegido) accion.bloque(elegido.valor)
        }}
        className="h-8 rounded-md border border-input bg-card px-2 text-[0.8125rem]"
      >
        {ESTILOS.map(({ valor, texto }) => (
          <option key={valor} value={valor}>
            {texto}
          </option>
        ))}
      </select>
    </>
  )
}

export function FormatoDelTexto({ seleccion, accion }: PropsDeGrupo) {
  return (
    <>
      <BotonDeFormato
        Icono={Bold}
        etiqueta="Negrita"
        title="Negrita (Ctrl+B)"
        aria-pressed={seleccion.negrita}
        onClick={() => accion.formato('bold')}
      />
      <BotonDeFormato
        Icono={Italic}
        etiqueta="Cursiva"
        title="Cursiva (Ctrl+I)"
        aria-pressed={seleccion.cursiva}
        onClick={() => accion.formato('italic')}
      />
      <BotonDeFormato
        Icono={Link2}
        etiqueta="Enlace"
        title="Enlace: selecciona el texto primero"
        aria-pressed={seleccion.enlace !== null}
        onClick={accion.abrirEnlace}
      />
    </>
  )
}

export function Bloques({ seleccion, accion }: PropsDeGrupo) {
  return (
    <>
      <BotonDeFormato
        Icono={List}
        etiqueta="Lista con viñetas"
        aria-pressed={seleccion.lista === 'bullet'}
        onClick={() => accion.lista('bullet')}
      />
      <BotonDeFormato
        Icono={ListOrdered}
        etiqueta="Lista numerada"
        aria-pressed={seleccion.lista === 'number'}
        onClick={() => accion.lista('number')}
      />
      <BotonDeFormato
        Icono={TextQuote}
        etiqueta="Cita"
        title="Cita destacada"
        aria-pressed={seleccion.cita}
        onClick={accion.cita}
      />
      <DialogoDeBiblioteca
        actual={null}
        alUsar={accion.insertarImagen}
        disparador={
          <BotonDeFormato
            Icono={ImagePlus}
            etiqueta="Insertar imagen"
            title="Insertar una imagen de Imágenes"
            onClick={accion.recordarSeleccion}
          />
        }
      />
    </>
  )
}
