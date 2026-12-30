'use client'

import { useEffect, useState } from 'react'

import estilos from './aviso-de-copia.module.css'
import { EVENTO_DE_COPIA } from './portapapeles'

const DURACION = 2200

// Aviso breve tras copiar («Enlace copiado», «Código 50202306 copiado»). Es una región
// `role="status"`: los lectores de pantalla lo leen sin mover el foco. Va una sola vez en la página.
export function AvisoDeCopia() {
  const [texto, setTexto] = useState('')
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let temporizador: ReturnType<typeof setTimeout> | undefined
    const alCopiar = (evento: Event) => {
      if (!(evento instanceof CustomEvent) || typeof evento.detail !== 'string') return
      setTexto(evento.detail)
      setVisible(true)
      clearTimeout(temporizador)
      temporizador = setTimeout(() => setVisible(false), DURACION)
    }
    window.addEventListener(EVENTO_DE_COPIA, alCopiar)
    return () => {
      window.removeEventListener(EVENTO_DE_COPIA, alCopiar)
      clearTimeout(temporizador)
    }
  }, [])

  return (
    <p className={visible ? `${estilos.aviso} ${estilos.visible}` : estilos.aviso} role="status">
      {texto}
    </p>
  )
}
