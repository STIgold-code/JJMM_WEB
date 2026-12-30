'use client'

import { useEffect, useState } from 'react'

import { copiarConAviso } from '@/compartido/componentes/portapapeles'

import estilos from './boton-copiar.module.css'
import { IconoCopiar } from './iconos-del-buscador'

const DURACION_DEL_AVISO = 2200

interface PropsBotonCopiar {
  codigo: string
  className?: string
}

// «Copiar» de cada código. El aviso para lectores de pantalla lo da `AvisoDeCopia`.
export function BotonCopiar({ codigo, className }: PropsBotonCopiar) {
  const [copiado, setCopiado] = useState(false)

  useEffect(() => {
    if (!copiado) return
    const temporizador = setTimeout(() => setCopiado(false), DURACION_DEL_AVISO)
    return () => clearTimeout(temporizador)
  }, [copiado])

  async function copiar() {
    await copiarConAviso(codigo, `Código ${codigo} copiado`)
    setCopiado(true)
  }

  const clases = [estilos.copiar, copiado ? estilos.copiado : '', className ?? '']
  return (
    <button
      type="button"
      className={clases.filter(Boolean).join(' ')}
      aria-label={`Copiar el código ${codigo}`}
      onClick={copiar}
    >
      <IconoCopiar />
      <span className={estilos.rotulo}>{copiado ? 'Copiado' : 'Copiar'}</span>
    </button>
  )
}
