'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState, useTransition } from 'react'

import {
  despublicarLaPublicacion,
  guardarBorradorDeLaPublicacion,
  publicarLaPublicacion,
} from '../../acciones/publicaciones'
import type { DatosDeEdicionDePublicacion } from '../../aplicacion/consultar-publicacion'
import type {
  EstadoDelGuardadoDePublicacion,
  PublicacionEscrita,
} from '../../aplicacion/escritura-de-publicaciones'

export type Edicion = ReturnType<typeof useEdicionDePublicacion>
export type { PublicacionEscrita }
import { envioDelFormulario, type ErroresDePublicacion } from '../../dominio/envio-de-publicacion'
import {
  type FormularioDePublicacion,
  hayCambiosEnLaPublicacion,
} from '../../dominio/formulario-de-publicacion'
import { rutaDeLaPublicacion } from '../../dominio/publicaciones'
import { avisarError, avisarExito } from '../mensajes/avisos'

export const ID_DEL_FORMULARIO = 'form-publicacion'

// Errores que devolvió el servidor. Tras un intento rechazado el foco va al primer campo con error.
function useErrores() {
  const [errores, setErrores] = useState<ErroresDePublicacion>({})
  const [rechazos, setRechazos] = useState(0)
  useEffect(() => {
    if (rechazos === 0) return
    const formulario = document.getElementById(ID_DEL_FORMULARIO)
    formulario?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [rechazos])
  const rechazar = (nuevos: ErroresDePublicacion) => {
    setErrores(nuevos)
    setRechazos((cuenta) => cuenta + 1)
    if (nuevos.general) avisarError(nuevos.general)
  }
  return { errores, setErrores, rechazar }
}

type Modo = 'borrador' | 'publicar'

// Lo guardado y cómo está en el blog; al responder bien el servidor, lo enviado pasa a ser lo
// guardado y una publicación recién creada pasa a su edición.
function useLoGuardado(datos: DatosDeEdicionDePublicacion) {
  const router = useRouter()
  const [original, setOriginal] = useState(datos.formulario)
  const [publicacion, setPublicacion] = useState<PublicacionEscrita | null>(datos.publicacion)
  const { errores, setErrores, rechazar } = useErrores()
  const alResponder = (
    resultado: EstadoDelGuardadoDePublicacion,
    enviado: FormularioDePublicacion,
  ) => {
    if (resultado.estado === 'error') return avisarError(resultado.error)
    if (resultado.estado === 'invalido') return rechazar(resultado.errores)
    setOriginal(enviado)
    setPublicacion(resultado.publicacion)
    setErrores({})
    avisarExito(resultado.aviso)
    if (publicacion === null) router.replace(rutaDeLaPublicacion(resultado.publicacion.id))
  }
  return { original, publicacion, errores, setErrores, alResponder }
}

// Estado de la edición (o la creación) de una publicación: lo guardado, lo que se escribe, si hay
// cambios y las tres escrituras (guardar borrador, publicar, despublicar).
export function useEdicionDePublicacion(datos: DatosDeEdicionDePublicacion) {
  const [formulario, setFormulario] = useState(datos.formulario)
  const [guardando, iniciar] = useTransition()
  const { original, publicacion, errores, setErrores, alResponder } = useLoGuardado(datos)

  const guardar = (modo: Modo) =>
    iniciar(async () => {
      const enviado = formulario
      const envio = envioDelFormulario(enviado, publicacion?.actualizadoEn ?? null)
      const accion = modo === 'borrador' ? guardarBorradorDeLaPublicacion : publicarLaPublicacion
      alResponder(await accion(publicacion?.id ?? null, envio), enviado)
    })

  const despublicar = () =>
    iniciar(async () => {
      if (!publicacion) return
      alResponder(await despublicarLaPublicacion(publicacion.id), original)
    })

  return {
    formulario,
    setFormulario,
    publicacion,
    errores,
    setErrores,
    sucio: hayCambiosEnLaPublicacion(original, formulario),
    guardando,
    guardar,
    despublicar,
  }
}
