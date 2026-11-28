'use client'

import Link from 'next/link'

import { enContacto } from '../../dominio/cambios-de-seccion'
import type { ErroresDeSeccion } from '../../dominio/errores-de-seccion'
import type { ContenidoDelFormulario } from '../../dominio/formulario-de-seccion'
import { RUTA_DE_MENSAJES } from '../../dominio/mensajes'
import { LARGOS_DE_CONTACTO } from '../../dominio/validacion-de-contacto'
import { AreaDeTexto } from '../comunes/area-de-texto'
import { Campo } from '../comunes/campo'
import { SelectorDeImagen } from '../comunes/selector-de-imagen'
import { TarjetaDelPanel } from '../inicio/tarjeta-del-panel'
import { OpcionesDelFormulario } from './opciones-del-formulario'
import type { CambiosDeSeccion } from './use-edicion-de-seccion'

type Contacto = Extract<ContenidoDelFormulario, { tipo: 'contacto' }>
type CampoDeTexto = 'formularioTitulo' | 'formularioBoton' | 'comoLlegar' | 'botonDelMapa'

interface Props {
  contenido: Contacto
  errores: ErroresDeSeccion
  cambios: CambiosDeSeccion
}

function enlazar({ contenido, errores, cambios }: Props) {
  return (campo: CampoDeTexto | 'formularioTexto') => ({
    value: contenido[campo],
    error: errores[campo],
    maxLength: LARGOS_DE_CONTACTO[campo],
    onChange: (evento: { target: { value: string } }) =>
      cambios.contenido(enContacto({ [campo]: evento.target.value }), [campo]),
  })
}

// «Formulario» de «Contáctanos»: sus textos y las opciones de «¿Qué necesitas?».
export function FormularioDeContactoDeLaSeccion(props: Props) {
  const enlace = enlazar(props)
  const bajada = (
    <>
      Los mensajes llegan a{' '}
      <Link href={RUTA_DE_MENSAJES} className="font-semibold text-primary underline">
        Mensajes de contacto
      </Link>
      .
    </>
  )
  return (
    <TarjetaDelPanel
      idDelTitulo="titulo-formulario"
      titulo="Formulario"
      accion={<p className="text-sm text-muted-foreground">{bajada}</p>}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 px-5 py-5 sm:grid-cols-2">
        <Campo
          id="form-titulo"
          etiqueta="Título del formulario"
          required
          {...enlace('formularioTitulo')}
        />
        <Campo id="form-boton" etiqueta="Texto del botón" required {...enlace('formularioBoton')} />
        <div className="sm:col-span-2">
          <AreaDeTexto id="form-texto" etiqueta="Texto" rows={2} {...enlace('formularioTexto')} />
        </div>
      </div>
      <OpcionesDelFormulario
        opciones={props.contenido.opciones}
        errores={props.errores}
        cambios={props.cambios}
      />
    </TarjetaDelPanel>
  )
}

// «Botones de cada sede»: se repiten en la pestaña de cada sede visible. Vacío, el sitio no
// muestra ese botón.
export function CanalesDeLaSeccion(props: Props) {
  const enlace = enlazar(props)
  const { contenido, errores, cambios } = props
  return (
    <TarjetaDelPanel
      idDelTitulo="titulo-canales"
      titulo="Botones de cada sede"
      bajada="Se repiten en la pestaña de cada sede visible."
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 px-5 py-5 sm:grid-cols-2">
        <Campo
          id="canal-llegar"
          etiqueta="Texto de «Cómo llegar»"
          ayuda="Si lo dejas vacío, no se muestra."
          {...enlace('comoLlegar')}
        />
        <Campo
          id="canal-mapa"
          etiqueta="Texto del botón del mapa"
          ayuda="Si lo dejas vacío, no hay botón y el mapa no se puede abrir."
          {...enlace('botonDelMapa')}
        />
        <div className="sm:col-span-2">
          <SelectorDeImagen
            id="seccion-foto-mapa"
            etiqueta="Foto de fondo del mapa"
            opcional
            valor={contenido.fotoDelMapa}
            alCambiar={(imagen) =>
              cambios.contenido(enContacto({ fotoDelMapa: imagen }), ['fotoDelMapa'])
            }
            ayuda="Se ve detrás del botón del mapa hasta que la persona lo pulsa; recién entonces se carga Google Maps."
            error={errores.fotoDelMapa}
          />
        </div>
      </div>
    </TarjetaDelPanel>
  )
}
