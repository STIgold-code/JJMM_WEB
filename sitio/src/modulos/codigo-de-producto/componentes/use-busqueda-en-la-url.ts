'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'

import { RUTA_DEL_BUSCADOR, rutaDeBusqueda } from '../dominio/rutas'

const ESPERA_AL_ESCRIBIR = 250

// Lleva lo escrito a `?q=` con `router.replace` tras una espera corta, sin recargar la página:
// el servidor dibuja los resultados. Si la consulta cambia desde fuera (un ejemplo, una miga, el
// botón «atrás»), el campo la toma; si es la que acaba de enviar el propio campo, no lo pisa.
export function useBusquedaEnLaUrl(consulta: string) {
  const router = useRouter()
  const [, iniciar] = useTransition()
  const espera = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [valor, setValor] = useState(consulta)
  const [enviada, setEnviada] = useState(consulta)
  const [anterior, setAnterior] = useState(consulta)

  if (consulta !== anterior) {
    setAnterior(consulta)
    if (consulta !== enviada) {
      setValor(consulta)
      setEnviada(consulta)
    }
  }

  useEffect(() => () => clearTimeout(espera.current), [])

  function enviar(texto: string) {
    clearTimeout(espera.current)
    const limpio = texto.trim()
    setEnviada(limpio)
    iniciar(() =>
      router.replace(limpio ? rutaDeBusqueda(limpio) : RUTA_DEL_BUSCADOR, { scroll: false }),
    )
  }

  function cambiar(texto: string) {
    setValor(texto)
    clearTimeout(espera.current)
    espera.current = setTimeout(() => enviar(texto), ESPERA_AL_ESCRIBIR)
  }

  // Para «Borrar la búsqueda»: el enlace ya navega a la raíz.
  function vaciar() {
    clearTimeout(espera.current)
    setValor('')
    setEnviada('')
  }

  return { valor, cambiar, enviarAhora: () => enviar(valor), vaciar }
}
