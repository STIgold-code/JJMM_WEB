'use client'

import { useSyncExternalStore } from 'react'

import { Icono } from '@/compartido/componentes/iconos/icono'

import type { PaginaParaCompartir } from '@/compartido/dominio/destinos-para-compartir'

// La capacidad del navegador no cambia durante la visita: no hay nada a qué suscribirse.
const sinSuscripcion = () => () => undefined
const hayMenuDelSistema = () => typeof navigator.share === 'function'
const enElServidor = () => false

interface PropsBotonCompartirNativo {
  publicacion: PaginaParaCompartir
  className: string | undefined
}

// «Compartir» que abre el menú del sistema (el del teléfono, con sus aplicaciones). Solo se
// dibuja si el navegador lo ofrece; los estilos lo muestran en pantallas chicas.
export function BotonCompartirNativo({ publicacion, className }: PropsBotonCompartirNativo) {
  const disponible = useSyncExternalStore(sinSuscripcion, hayMenuDelSistema, enElServidor)
  if (!disponible) return null

  function compartir() {
    // Cerrar el menú sin elegir rechaza la promesa: no es un error que haya que mostrar.
    navigator.share({ title: publicacion.titulo, url: publicacion.url }).catch(() => undefined)
  }

  return (
    <button type="button" className={className} onClick={compartir}>
      <Icono nombre="compartir" />
      Compartir
    </button>
  )
}
