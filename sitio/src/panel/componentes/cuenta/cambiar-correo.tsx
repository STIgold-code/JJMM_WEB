'use client'

import { useEffect, useRef } from 'react'

import type { ErroresDeCorreo } from '../../dominio/validacion-de-mi-cuenta'
import { Campo } from '../comunes/campo'
import { CampoDeClave } from '../comunes/campo-de-clave'
import { TarjetaDelPanel } from '../inicio/tarjeta-del-panel'
import { Button } from '../ui/button'
import { type CambioDeCorreo, useCambioDeCorreo } from './use-cambio-de-correo'

interface PropsDeCampos {
  campos: CambioDeCorreo
  errores: ErroresDeCorreo
  cambiar: (campo: keyof CambioDeCorreo, valor: string) => void
}

function CamposDelCorreo({ campos, errores, cambiar }: PropsDeCampos) {
  return (
    <>
      <Campo
        id="correo-nuevo"
        etiqueta="Correo nuevo"
        type="email"
        autoComplete="email"
        value={campos.correo}
        error={errores.correo}
        onChange={(evento) => cambiar('correo', evento.target.value)}
      />
      <CampoDeClave
        id="clave-para-el-correo"
        etiqueta="Contraseña actual"
        autoComplete="current-password"
        valor={campos.clave}
        alCambiar={(valor) => cambiar('clave', valor)}
        error={errores.clave}
      />
    </>
  )
}

// «Cambiar correo»: el correo nuevo y la contraseña actual (la verifica el servidor con el
// ingreso de Payload). Al volver con errores, el foco va al primer campo con error.
export function CambiarCorreo() {
  const { campos, errores, cambiando, cambiar, enviar } = useCambioDeCorreo()
  const formulario = useRef<HTMLFormElement>(null)

  useEffect(() => {
    formulario.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [errores])

  return (
    <form
      ref={formulario}
      noValidate
      onSubmit={(evento) => {
        evento.preventDefault()
        enviar()
      }}
    >
      <TarjetaDelPanel
        idDelTitulo="titulo-correo"
        titulo="Cambiar correo"
        bajada="Es el correo con el que ingresas al panel. Para cambiarlo, confirma tu contraseña."
      >
        <div className="grid gap-4 px-5 py-5">
          <CamposDelCorreo campos={campos} errores={errores} cambiar={cambiar} />
          <div>
            <Button
              type="submit"
              disabled={cambiando}
              className="hover:bg-primary-hover max-sm:w-full"
            >
              {cambiando ? 'Cambiando…' : 'Cambiar correo'}
            </Button>
          </div>
        </div>
      </TarjetaDelPanel>
    </form>
  )
}
