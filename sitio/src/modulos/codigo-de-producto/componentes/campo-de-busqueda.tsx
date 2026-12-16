'use client'

import Link from 'next/link'
import { type FormEvent, type RefObject, useEffect, useRef } from 'react'

import { Icono } from '@/compartido/componentes/iconos/icono'

import { RUTA_DEL_BUSCADOR } from '../dominio/rutas'
import estilos from './campo-de-busqueda.module.css'
import { IconoLupa } from './iconos-del-buscador'
import { useBusquedaEnLaUrl } from './use-busqueda-en-la-url'

// «/» lleva al campo desde cualquier lugar que no sea otro campo. «Escape» ya lo borra el
// navegador en un campo de búsqueda, y ese cambio llega como cualquier otro.
function useAtajoDelCampo(campo: RefObject<HTMLInputElement | null>) {
  useEffect(() => {
    const alPulsar = (evento: KeyboardEvent) => {
      const activo = document.activeElement
      const escribiendo =
        activo instanceof HTMLInputElement || activo instanceof HTMLTextAreaElement
      if (evento.key !== '/' || escribiendo) return
      evento.preventDefault()
      campo.current?.focus()
    }
    document.addEventListener('keydown', alPulsar)
    return () => document.removeEventListener('keydown', alPulsar)
  }, [campo])
}

// «Borrar la búsqueda»: un enlace al buscador sin consulta, así también funciona sin JavaScript.
function BotonBorrar({ alBorrar }: { alBorrar: () => void }) {
  return (
    <Link
      className={estilos.limpiar}
      href={RUTA_DEL_BUSCADOR}
      replace
      scroll={false}
      onClick={alBorrar}
    >
      <Icono nombre="cerrar" />
      <span className="oculto">Borrar la búsqueda</span>
    </Link>
  )
}

// Buscador (S2). Sin JavaScript es un formulario GET a `?q=`; con JavaScript actualiza la URL
// mientras se escribe.
export function CampoDeBusqueda({ consulta }: { consulta: string }) {
  const campo = useRef<HTMLInputElement>(null)
  const { valor, cambiar, enviarAhora, vaciar } = useBusquedaEnLaUrl(consulta)
  useAtajoDelCampo(campo)

  const alEnviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    enviarAhora()
  }
  const alBorrar = () => {
    vaciar()
    campo.current?.focus()
  }

  return (
    <form className={estilos.buscador} role="search" action={RUTA_DEL_BUSCADOR} onSubmit={alEnviar}>
      <label className="oculto" htmlFor="consulta">
        Nombre del producto o código
      </label>
      <IconoLupa className={estilos.lupa} />
      <input
        ref={campo}
        id="consulta"
        name="q"
        type="search"
        className={estilos.campo}
        value={valor}
        onChange={(evento) => cambiar(evento.target.value)}
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
        maxLength={100}
        placeholder="Por ejemplo: gaseosa, cemento, 50202306"
      />
      {valor ? <BotonBorrar alBorrar={alBorrar} /> : null}
    </form>
  )
}
