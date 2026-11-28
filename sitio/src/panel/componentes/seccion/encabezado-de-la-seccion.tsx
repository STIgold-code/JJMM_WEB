'use client'

import { Info, TriangleAlert } from 'lucide-react'
import Link from 'next/link'

import type { ErroresDeSeccion } from '../../dominio/errores-de-seccion'
import type { EncabezadoDelFormulario } from '../../dominio/formulario-de-seccion'
import { RUTA_DEL_MENU_DEL_SITIO } from '../../dominio/menu-del-sitio'
import { type EnlaceASeccion, notaDelAncla } from '../../dominio/nota-del-ancla'
import { LARGOS_DEL_ENCABEZADO } from '../../dominio/validacion-de-seccion'
import { AreaDeTexto } from '../comunes/area-de-texto'
import { Campo } from '../comunes/campo'
import { TarjetaDelPanel } from '../inicio/tarjeta-del-panel'
import type { CambiosDeSeccion } from './use-edicion-de-seccion'

interface Props {
  encabezado: EncabezadoDelFormulario
  // El ancla guardada (la nota compara contra ella).
  anclaGuardada: string
  enlaces: readonly EnlaceASeccion[]
  puedeEditarElMenu: boolean
  errores: ErroresDeSeccion
  cambios: CambiosDeSeccion
}

// La nota de la maqueta: quién lleva a esta sección por su ancla y qué pasa si se cambia.
function NotaDelAncla(props: Props) {
  const nota = notaDelAncla({
    original: props.anclaGuardada,
    actual: props.encabezado.ancla.trim(),
    enlaces: props.enlaces,
    puedeEditarElMenu: props.puedeEditarElMenu,
  })
  const pendiente = nota.tono === 'pendiente'
  const Icono = pendiente ? TriangleAlert : Info
  return (
    <div
      aria-live="polite"
      className={`flex gap-2 rounded-md border px-3 py-2 text-[0.8125rem] ${pendiente ? 'border-pendiente-borde bg-pendiente-fondo text-pendiente' : 'bg-muted text-muted-foreground'}`}
    >
      <Icono aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <p>
        {nota.texto}{' '}
        {nota.enlaceAlMenu && (
          <Link href={RUTA_DEL_MENU_DEL_SITIO} className="font-semibold underline">
            Abrir Menú del sitio
          </Link>
        )}
      </p>
    </div>
  )
}

function Ancla(props: Props) {
  const { encabezado, errores, cambios } = props
  return (
    <details className="rounded-md border bg-muted/40 px-3 py-2" open={Boolean(errores.ancla)}>
      <summary className="cursor-pointer text-sm font-semibold">
        Enlace desde el menú (ancla)
      </summary>
      <div className="mt-3">
        <Campo
          id="seccion-ancla"
          etiqueta="Ancla"
          maxLength={LARGOS_DEL_ENCABEZADO.ancla}
          ayuda="Nombre corto para que el menú lleve a esta sección, sin #."
          error={errores.ancla}
          value={encabezado.ancla}
          onChange={(evento) => cambios.encabezado('ancla', evento.target.value)}
        />
      </div>
    </details>
  )
}

// «Encabezado de la sección»: título, bajada y ancla (`camposDeSeccion`), con la nota del menú.
export function EncabezadoDeLaSeccion(props: Props) {
  const { encabezado, errores, cambios } = props
  return (
    <TarjetaDelPanel idDelTitulo="titulo-encabezado" titulo="Encabezado de la sección">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 px-5 py-5">
        <Campo
          id="seccion-titulo"
          etiqueta="Título"
          required
          maxLength={LARGOS_DEL_ENCABEZADO.titulo}
          error={errores.titulo}
          value={encabezado.titulo}
          onChange={(evento) => cambios.encabezado('titulo', evento.target.value)}
        />
        <AreaDeTexto
          id="seccion-bajada"
          etiqueta="Bajada"
          rows={2}
          maxLength={LARGOS_DEL_ENCABEZADO.bajada}
          ayuda="Opcional. Texto corto debajo del título."
          error={errores.bajada}
          value={encabezado.bajada}
          onChange={(evento) => cambios.encabezado('bajada', evento.target.value)}
        />
        <Ancla {...props} />
        <NotaDelAncla {...props} />
      </div>
    </TarjetaDelPanel>
  )
}
