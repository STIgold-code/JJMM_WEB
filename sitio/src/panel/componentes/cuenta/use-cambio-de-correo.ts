'use client'

import { useState, useTransition } from 'react'

import { cambiarElCorreoPropio } from '../../acciones/cuenta'
import type { ErroresDeCorreo } from '../../dominio/validacion-de-mi-cuenta'
import { avisarError, avisarExito } from '../mensajes/avisos'

export interface CambioDeCorreo {
  correo: string
  clave: string
}

const VACIO: CambioDeCorreo = { correo: '', clave: '' }

// Estado del cambio de correo. El servidor valida el correo y verifica la contraseña actual; la
// contraseña se borra de la pantalla tras cualquier respuesta. Al cambiarlo, la acción revalida
// el panel y «Datos» muestra el correo nuevo, leído de la sesión.
export function useCambioDeCorreo() {
  const [campos, setCampos] = useState<CambioDeCorreo>(VACIO)
  const [errores, setErrores] = useState<ErroresDeCorreo>({})
  const [cambiando, iniciar] = useTransition()

  const cambiar = (campo: keyof CambioDeCorreo, valor: string) => {
    setCampos((actuales) => ({ ...actuales, [campo]: valor }))
    setErrores((actuales) => {
      const resto = { ...actuales }
      delete resto[campo]
      return resto
    })
  }

  const enviar = () => {
    if (cambiando) return
    iniciar(async () => {
      const estado = await cambiarElCorreoPropio(campos)
      setCampos((actuales) => ({ ...actuales, clave: '' }))
      if (estado.estado === 'cambiado') {
        setCampos(VACIO)
        setErrores({})
        avisarExito(estado.aviso)
      } else if (estado.estado === 'error') avisarError(estado.error)
      else setErrores(estado.errores)
      if (estado.estado === 'invalido' && estado.errores.general)
        avisarError(estado.errores.general)
    })
  }

  return { campos, errores, cambiando, cambiar, enviar }
}
