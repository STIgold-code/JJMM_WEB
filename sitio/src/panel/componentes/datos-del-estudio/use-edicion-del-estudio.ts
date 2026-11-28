'use client'

import type { RedSocial } from '@/compartido/dominio/configuracion-del-sitio'

import { guardarLosDatosDelEstudio } from '../../acciones/datos-del-estudio'
import { cambiarFila, moverFila, quitarFila } from '../../dominio/filas-editables'
import {
  agregarRed,
  erroresEnVivoDelEstudio,
  type FormularioDelEstudio,
  formularioDelEstudioParaGuardar,
  hayCambiosEnElEstudio,
} from '../../dominio/formulario-del-estudio'
import type {
  CampoDeImagenDelEstudio,
  CampoDeTextoDelEstudio,
} from '../../dominio/lectura-de-datos-del-estudio'
import type { ImagenElegida } from '../../dominio/selector-de-imagen'
import type { ErroresDelEstudio } from '../../dominio/validacion-de-datos-del-estudio'
import { useEdicionDeGlobal } from '../comunes/use-edicion-de-global'
import type { EdicionEnPagina } from '../comunes/use-edicion-en-pagina'
import { useFocoTrasMover } from '../comunes/use-foco-tras-mover'

export interface CambiosDelEstudio {
  cambiarTexto: (campo: CampoDeTextoDelEstudio, valor: string) => void
  cambiarImagen: (campo: CampoDeImagenDelEstudio, valor: ImagenElegida | null) => void
  agregarRed: () => void
  cambiarRed: (clave: number, cambio: { red?: RedSocial; url?: string }) => void
  quitarRed: (clave: number) => void
  moverRed: (desde: number, hacia: number, paso?: -1 | 1) => void
}

export interface PropsDeSeccionDelEstudio {
  formulario: FormularioDelEstudio
  errores: ErroresDelEstudio
  cambios: CambiosDelEstudio
}

type Edicion = EdicionEnPagina<FormularioDelEstudio, ErroresDelEstudio>
type Cambio = (actual: FormularioDelEstudio) => FormularioDelEstudio

// Cada cambio borra el error del servidor de lo que se tocó; al tocar las redes, los errores por
// posición ya no corresponden y se borran. El aviso de «alguien guardó mientras tanto» se queda.
function cambiosDelEstudio({ setFormulario, setErrores }: Edicion) {
  const enLasRedes = (cambio: Cambio) => {
    setFormulario(cambio)
    setErrores(({ red: _, redes: __, ...resto }) => resto)
  }
  return {
    enLasRedes,
    cambiarTexto: (campo: CampoDeTextoDelEstudio, valor: string) => {
      setFormulario((actual) => ({ ...actual, [campo]: valor }))
      setErrores(({ [campo]: _, ...resto }) => resto)
    },
    cambiarImagen: (campo: CampoDeImagenDelEstudio, valor: ImagenElegida | null) => {
      setFormulario((actual) => ({ ...actual, [campo]: valor }))
      setErrores(({ [campo]: _, ...resto }) => resto)
    },
  }
}

// «Datos del estudio» en su página, con la barra de guardado. Tras mover una red con sus flechas,
// el foco vuelve a la flecha de esa red en su lugar nuevo.
export function useEdicionDelEstudio(guardado: FormularioDelEstudio, version: string | null) {
  const { raiz, edicion, desactualizada } = useEdicionDeGlobal<
    FormularioDelEstudio,
    ErroresDelEstudio
  >({
    guardado,
    version,
    hayCambios: hayCambiosEnElEstudio,
    guardarEnServidor: (formulario, actual) =>
      guardarLosDatosDelEstudio(formularioDelEstudioParaGuardar(formulario, actual)),
  })
  const { formulario } = edicion
  const pedirFoco = useFocoTrasMover(formulario.redes)
  const { enLasRedes, cambiarTexto, cambiarImagen } = cambiosDelEstudio(edicion)
  const cambios: CambiosDelEstudio = {
    cambiarTexto,
    cambiarImagen,
    agregarRed: () => enLasRedes(agregarRed),
    cambiarRed: (clave, cambio) =>
      enLasRedes((f) => ({ ...f, redes: cambiarFila(f.redes, clave, cambio) })),
    quitarRed: (clave) => enLasRedes((f) => ({ ...f, redes: quitarFila(f.redes, clave) })),
    moverRed: (desde, hacia, paso) => {
      const red = formulario.redes[desde]
      if (red && paso) pedirFoco({ id: `red-${red.clave}`, paso })
      enLasRedes((f) => ({ ...f, redes: moverFila(f.redes, desde, hacia) }))
    },
  }
  // Lo que dijo el servidor de un campo gana a lo detectado en vivo.
  const errores = { ...erroresEnVivoDelEstudio(formulario), ...edicion.errores }
  return { raiz, edicion, cambios, errores, desactualizada }
}
