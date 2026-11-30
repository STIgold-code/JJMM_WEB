'use client'

import type { DatosDeEdicionDePublicacion } from '../../aplicacion/consultar-publicacion'
import type { ErroresDePublicacion } from '../../dominio/envio-de-publicacion'
import type { EstadoDePublicacion } from '../../dominio/estado-de-publicacion'
import type { FormularioDePublicacion } from '../../dominio/formulario-de-publicacion'
import { SelectorDeImagen } from '../comunes/selector-de-imagen'
import type { Cambios } from './cambios-de-la-publicacion'
import { EstadoDeLaPublicacion } from './estado-de-la-publicacion'
import { SelectorDeCategoria } from './selector-de-categoria'
import { SelectorDeEtiquetas } from './selector-de-etiquetas'

interface Props {
  datos: DatosDeEdicionDePublicacion
  estado: EstadoDePublicacion
  formulario: FormularioDePublicacion
  errores: ErroresDePublicacion
  cambios: Cambios
  alVerVistaPrevia: () => void
}

const TARJETA = 'grid gap-4 rounded-lg border bg-card p-5 shadow-sm'

type PropsDeTarjeta = Pick<Props, 'datos' | 'formulario' | 'errores' | 'cambios'>

function Organizacion({ datos, formulario, errores, cambios }: PropsDeTarjeta) {
  return (
    <section aria-labelledby="titulo-organizacion" className={TARJETA}>
      <h2 id="titulo-organizacion" className="text-[1.0625rem] leading-[1.35] font-[650]">
        Categoría y etiquetas
      </h2>
      <SelectorDeCategoria
        categorias={datos.categorias}
        valor={formulario.categoria}
        error={errores.categoria}
        alCambiar={(id) => cambios.cambiar('categoria', id)}
      />
      <SelectorDeEtiquetas
        etiquetas={datos.etiquetas}
        elegidas={formulario.etiquetas}
        error={errores.etiquetas}
        alCambiar={(ids) => cambios.cambiar('etiquetas', ids)}
      />
    </section>
  )
}

// Columna lateral de la maqueta: estado y fecha, categoría y etiquetas, imagen principal. En
// escritorio acompaña al texto al bajar; en el celular va después.
export function LateralDeLaPublicacion(props: Props) {
  const { estado, formulario, errores, cambios, alVerVistaPrevia } = props
  return (
    <div className="grid gap-4 amplio:sticky amplio:top-[calc(3.5rem+1.25rem)]">
      <EstadoDeLaPublicacion
        estado={estado}
        fecha={formulario.fecha}
        error={errores.fecha}
        alCambiarFecha={(fecha) => cambios.cambiar('fecha', fecha)}
        alVerVistaPrevia={alVerVistaPrevia}
      />
      <Organizacion {...props} />
      <section aria-label="Imagen principal" className={TARJETA}>
        <SelectorDeImagen
          id="pub-imagen"
          etiqueta="Imagen principal"
          valor={formulario.imagen}
          alCambiar={(imagen) => cambios.cambiar('imagen', imagen)}
          opcional
          ayuda="Opcional. Se ve en el listado y al abrir el artículo."
          error={errores.imagen}
        />
      </section>
    </div>
  )
}
