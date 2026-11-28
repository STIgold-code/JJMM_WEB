'use client'

import { enPlanes, enServicios } from '../../dominio/cambios-de-seccion'
import type { ErroresDeSeccion } from '../../dominio/errores-de-seccion'
import type { ContenidoDelFormulario } from '../../dominio/formulario-de-seccion'
import { LARGOS_DE_CONTENIDO } from '../../dominio/validacion-de-contenido-de-seccion'
import { Campo } from '../comunes/campo'
import { SelectorDeImagen } from '../comunes/selector-de-imagen'
import { TarjetaDelPanel } from '../inicio/tarjeta-del-panel'
import type { CambiosDeSeccion } from './use-edicion-de-seccion'

type De<T extends ContenidoDelFormulario['tipo']> = Extract<ContenidoDelFormulario, { tipo: T }>

interface Props<T extends ContenidoDelFormulario['tipo']> {
  contenido: De<T>
  errores: ErroresDeSeccion
  cambios: CambiosDeSeccion
}

// «La rueda» de «Nuestros servicios»: la imagen (obligatoria) y el texto del botón de cada área.
export function RuedaDeLaSeccion({ contenido, errores, cambios }: Props<'servicios'>) {
  return (
    <TarjetaDelPanel idDelTitulo="titulo-rueda" titulo="La rueda">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 px-5 py-5">
        <SelectorDeImagen
          id="seccion-imagen-rueda"
          etiqueta="Imagen de la rueda SIGE Mype"
          valor={contenido.imagenDeLaRueda}
          alCambiar={(imagen) =>
            cambios.contenido(enServicios({ imagenDeLaRueda: imagen }), ['imagenDeLaRueda'])
          }
          ayuda="Los gajos de cada área están marcados sobre esta imagen. Si la cambias, usa una de 500 × 550 píxeles con la rueda en la misma posición."
          error={errores.imagenDeLaRueda}
        />
        <Campo
          id="seccion-boton"
          etiqueta="Texto del botón de cada área"
          required
          maxLength={LARGOS_DE_CONTENIDO.boton}
          error={errores.textoDelBoton}
          value={contenido.textoDelBoton}
          onChange={(evento) =>
            cambios.contenido(enServicios({ textoDelBoton: evento.target.value }), [
              'textoDelBoton',
            ])
          }
        />
      </div>
    </TarjetaDelPanel>
  )
}

// «Textos de la tabla» de «Nuestros planes». Ningún texto admite montos (S9).
export function TextosDeLaTabla({ contenido, errores, cambios }: Props<'planes'>) {
  const campo = (
    nombre: 'encabezadoDeCaracteristicas' | 'textoDelBoton' | 'notaAlPie',
    etiqueta: string,
    extra: { required?: boolean; ayuda?: string; maxLength: number },
  ) => (
    <Campo
      id={`seccion-${nombre}`}
      etiqueta={etiqueta}
      error={errores[nombre]}
      value={contenido[nombre]}
      onChange={(evento) =>
        cambios.contenido(enPlanes({ [nombre]: evento.target.value }), [nombre])
      }
      {...extra}
    />
  )
  return (
    <TarjetaDelPanel idDelTitulo="titulo-tabla" titulo="Textos de la tabla">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 px-5 py-5 sm:grid-cols-2">
        {campo('encabezadoDeCaracteristicas', 'Encabezado de la columna de filas', {
          required: true,
          maxLength: LARGOS_DE_CONTENIDO.encabezado,
        })}
        {campo('textoDelBoton', 'Texto del botón de cada plan', {
          required: true,
          maxLength: LARGOS_DE_CONTENIDO.boton,
        })}
        <div className="sm:col-span-2">
          {campo('notaAlPie', 'Nota al pie de la tabla', {
            ayuda: 'Opcional. Sin montos ni precios.',
            maxLength: LARGOS_DE_CONTENIDO.nota,
          })}
        </div>
      </div>
    </TarjetaDelPanel>
  )
}
