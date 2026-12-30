'use client'

import { useEffect, useState } from 'react'

import { Icono } from '@/compartido/componentes/iconos/icono'
import { copiarConAviso } from '@/compartido/componentes/portapapeles'

const DURACION_DEL_AVISO = 2200
const ROTULO = 'Copiar enlace'
const ROTULO_COPIADO = 'Enlace copiado'

interface PropsBotonCopiarEnlace {
  enlace: string
  className: string | undefined
  // Clase que se suma mientras dura el aviso.
  claseCopiado: string | undefined
  // Con el nombre a la vista (cierre del artículo) o solo el ícono (riel).
  conTexto?: boolean
}

// «Copiar enlace» de una publicación. El aviso para lectores de pantalla lo da `AvisoDeCopia`.
export function BotonCopiarEnlace(props: PropsBotonCopiarEnlace) {
  const { enlace, className, claseCopiado, conTexto = false } = props
  const [copiado, setCopiado] = useState(false)

  useEffect(() => {
    if (!copiado) return
    const temporizador = setTimeout(() => setCopiado(false), DURACION_DEL_AVISO)
    return () => clearTimeout(temporizador)
  }, [copiado])

  async function copiar() {
    await copiarConAviso(enlace, ROTULO_COPIADO)
    setCopiado(true)
  }

  const clases = [className, copiado ? claseCopiado : undefined].filter(Boolean).join(' ')
  return (
    <button type="button" className={clases} data-nombre={ROTULO} onClick={copiar}>
      <Icono nombre={copiado ? 'incluido' : 'enlace'} />
      {conTexto ? (
        <span>{copiado ? ROTULO_COPIADO : ROTULO}</span>
      ) : (
        <span className="oculto">{ROTULO}</span>
      )}
    </button>
  )
}
