'use client'

import { useState } from 'react'

import { guardarLaSeccion } from '../../acciones/secciones-del-inicio'
import {
  type CampoSimpleDeSeccion,
  type ErroresDeSeccion,
  sinErroresDeLista,
} from '../../dominio/errores-de-seccion'
import {
  type ContenidoDelFormulario,
  type EncabezadoDelFormulario,
  type FormularioDeSeccion,
  hayCambiosEnLaSeccion,
  seccionParaGuardar,
} from '../../dominio/formulario-de-seccion'
import { anclaRepetida } from '../../dominio/nota-del-ancla'
import { ERROR_ANCLA_REPETIDA } from '../../dominio/seccion-del-inicio'
import { errorDelAncla } from '../../dominio/validacion-de-seccion'
import { useEdicionDeGlobal } from '../comunes/use-edicion-de-global'
import type { EdicionEnPagina } from '../comunes/use-edicion-en-pagina'
import { useFocoTrasMover } from '../comunes/use-foco-tras-mover'

type Cambio = (contenido: ContenidoDelFormulario) => ContenidoDelFormulario

export interface CambiosDeSeccion {
  encabezado: (campo: keyof EncabezadoDelFormulario, valor: string) => void
  // Un cambio de lo propio del tipo; borra el error del servidor de los campos que toca.
  contenido: (cambio: Cambio, campos: readonly CampoSimpleDeSeccion[]) => void
  // Agregar, quitar o mover filas: los errores por posición ya no corresponden.
  lista: (cambio: Cambio, lista: 'cifras' | 'opciones') => void
  // Una fila que cambia de texto: borra solo su error.
  fila: (cambio: Cambio, lista: 'cifra' | 'opcion', indice: number) => void
  // Tras mover una fila con sus flechas, el foco vuelve a esa flecha en su lugar nuevo.
  // `fila`: el `data-fila` de la fila que se movió.
  pedirFoco: (fila: string, paso: -1 | 1) => void
}

type Edicion = EdicionEnPagina<FormularioDeSeccion, ErroresDeSeccion>

function sinErrorDeFila(errores: Partial<ErroresDeSeccion>, lista: 'cifra' | 'opcion', i: number) {
  const actuales = errores[lista]
  if (!actuales?.[i]) return errores
  const copia = { ...actuales }
  delete copia[i]
  return { ...errores, [lista]: copia }
}

function cambiosDeSeccion({ setFormulario, setErrores }: Edicion) {
  const enContenido = (cambio: Cambio) =>
    setFormulario((actual) => ({ ...actual, contenido: cambio(actual.contenido) }))
  return {
    encabezado: (campo: keyof EncabezadoDelFormulario, valor: string) => {
      setFormulario((actual) => ({
        ...actual,
        encabezado: { ...actual.encabezado, [campo]: valor },
      }))
      setErrores(({ [campo]: _, ...resto }) => resto)
    },
    contenido: (cambio: Cambio, campos: readonly CampoSimpleDeSeccion[]) => {
      enContenido(cambio)
      setErrores((actuales) => {
        const copia = { ...actuales }
        for (const campo of campos) delete copia[campo]
        return copia
      })
    },
    lista: (cambio: Cambio, lista: 'cifras' | 'opciones') => {
      enContenido(cambio)
      setErrores((actuales) => sinErroresDeLista(actuales, lista))
    },
    fila: (cambio: Cambio, lista: 'cifra' | 'opcion', indice: number) => {
      enContenido(cambio)
      setErrores((actuales) => sinErrorDeFila(actuales, lista, indice))
    },
  }
}

// Lo que se puede marcar mientras se escribe: el ancla (forma y repetida). El servidor vuelve a
// validar todo.
function erroresEnVivo(formulario: FormularioDeSeccion, otrasAnclas: readonly string[]) {
  const ancla = formulario.encabezado.ancla.trim()
  const error = anclaRepetida(otrasAnclas, ancla) ? ERROR_ANCLA_REPETIDA : errorDelAncla(ancla)
  return error ? { ancla: error } : {}
}

interface Opciones {
  seccion: string
  guardado: FormularioDeSeccion
  version: string
  otrasAnclas: readonly string[]
}

// Edición de una sección del inicio en su página, con la barra de guardado. «Descartar» vuelve a
// dibujar el editor de la presentación (`reinicio`), que no es un campo controlado.
export function useEdicionDeSeccion({ seccion, guardado, version, otrasAnclas }: Opciones) {
  const { raiz, edicion, desactualizada } = useEdicionDeGlobal<
    FormularioDeSeccion,
    ErroresDeSeccion
  >({
    guardado,
    version,
    hayCambios: hayCambiosEnLaSeccion,
    guardarEnServidor: (formulario, actual) =>
      guardarLaSeccion(seccionParaGuardar(formulario, seccion, actual)),
  })
  const [reinicio, setReinicio] = useState(0)
  const pedir = useFocoTrasMover(edicion.formulario.contenido)
  const cambios: CambiosDeSeccion = {
    ...cambiosDeSeccion(edicion),
    pedirFoco: (fila, paso) => pedir({ id: fila, paso }),
  }
  const descartar = () => {
    edicion.descartar()
    setReinicio((n) => n + 1)
  }
  // Lo que dijo el servidor de un campo gana a lo detectado en vivo.
  const errores = { ...erroresEnVivo(edicion.formulario, otrasAnclas), ...edicion.errores }
  return { raiz, edicion: { ...edicion, descartar }, cambios, errores, desactualizada, reinicio }
}
