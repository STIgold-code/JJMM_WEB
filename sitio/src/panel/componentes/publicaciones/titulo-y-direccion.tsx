'use client'

import { PenLine, TriangleAlert } from 'lucide-react'
import { useState } from 'react'

import { rutaDePublicacion } from '@/modulos/blog/dominio/rutas-del-blog'

import type { ErroresDePublicacion } from '../../dominio/envio-de-publicacion'
import {
  avisoDeCambioDeSlug,
  type FormularioDePublicacion,
  LARGO_DEL_EXTRACTO,
} from '../../dominio/formulario-de-publicacion'
import { AreaDeTexto } from '../comunes/area-de-texto'
import { Campo } from '../comunes/campo'
import { MensajeDeError } from '../comunes/mensaje-de-error'
import { Button } from '../ui/button'
import type { Cambios } from './cambios-de-la-publicacion'

interface Props {
  formulario: FormularioDePublicacion
  errores: ErroresDePublicacion
  cambios: Cambios
  // Dirección con que está en el blog (si está publicada), para avisar si se cambia.
  slugPublico: string | null
}

function DireccionActual({ slug, alCambiar }: { slug: string; alCambiar: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8125rem] text-muted-foreground">
      <span>Dirección:</span>
      <code className="rounded-sm bg-muted px-[0.35rem] py-[0.1rem] font-semibold text-foreground [overflow-wrap:anywhere]">
        {rutaDePublicacion(slug || 'se-genera-del-titulo')}
      </code>
      <Button type="button" variant="ghost" size="sm" onClick={alCambiar}>
        <PenLine aria-hidden="true" />
        Cambiar
      </Button>
    </div>
  )
}

function Direccion(props: Props) {
  const [editando, setEditando] = useState(false)
  if (!editando && !props.errores.slug)
    return <DireccionActual slug={props.formulario.slug} alCambiar={() => setEditando(true)} />
  return <DireccionEnEdicion {...props} alTerminar={() => setEditando(false)} />
}

function DireccionEnEdicion(props: Props & { alTerminar: () => void }) {
  const { formulario, errores, cambios, slugPublico } = props
  const aviso = avisoDeCambioDeSlug(slugPublico !== null, slugPublico, formulario.slug)
  return (
    <div className="grid gap-[0.4rem]">
      <Campo
        id="pub-slug"
        etiqueta="Dirección en el blog"
        value={formulario.slug}
        onChange={(evento) => cambios.cambiarSlug(evento.target.value)}
        ayuda="Sale del título. Minúsculas, números y guiones."
        error={errores.slug}
      />
      {aviso && (
        <p className="flex items-start gap-2 rounded-md border border-pendiente-borde bg-pendiente-fondo px-3 py-2 text-[0.8125rem] text-pendiente">
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 flex-none" />
          {aviso}
        </p>
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-fit bg-card"
        onClick={props.alTerminar}
      >
        Listo
      </Button>
    </div>
  )
}

// Título, dirección (sale del título; se puede cambiar, con aviso si ya está publicada) y extracto
// con su contador.
export function TituloYDireccion(props: Props) {
  const { formulario, errores, cambios } = props
  return (
    <section
      aria-label="Título y dirección"
      className="grid gap-4 rounded-lg border bg-card p-5 shadow-sm"
    >
      <Campo
        id="pub-titulo"
        etiqueta="Título"
        value={formulario.titulo}
        onChange={(evento) => cambios.cambiarTitulo(evento.target.value)}
        placeholder="Por ejemplo, Cómo preparar tus documentos para el cierre del mes"
        error={errores.titulo}
        className="grid gap-[0.4rem] [&_input]:h-11 [&_input]:text-lg [&_input]:font-semibold"
      />
      <Direccion {...props} />
      <AreaDeTexto
        id="pub-extracto"
        etiqueta="Extracto"
        value={formulario.extracto}
        onChange={(evento) => cambios.cambiar('extracto', evento.target.value)}
        maxLength={LARGO_DEL_EXTRACTO}
        rows={3}
        ayuda={`El resumen que se ve en el listado del blog; se pide para publicar. ${formulario.extracto.length} de ${LARGO_DEL_EXTRACTO} caracteres.`}
        error={errores.extracto}
      />
      {errores.general && <MensajeDeError id="pub-error-general" texto={errores.general} />}
    </section>
  )
}
