'use client'

import type { AnclaDelInicio } from '../../dominio/anclas-del-inicio'
import { type ItemDelFormulario, itemNuevo } from '../../dominio/menu-del-sitio'
import { Confirmacion } from '../comunes/confirmacion'
import { HojaDeItem } from './hoja-de-item'
import type { CambiosDelMenu } from './use-edicion-del-menu'

interface Props {
  // Qué ítem se edita en el panel lateral (`item` nulo: uno nuevo).
  abierto: { item: ItemDelFormulario | null } | null
  aQuitar: ItemDelFormulario | null
  anclas: readonly AnclaDelInicio[]
  cambios: CambiosDelMenu
  alCerrarHoja: () => void
  alCerrarConfirmacion: () => void
}

type PropsDeLaHoja = Pick<Props, 'anclas' | 'cambios' | 'alCerrarHoja'> & {
  editado: ItemDelFormulario | null
}

// «Listo» deja el ítem en la lista: uno existente conserva su clave y su id; uno nuevo va al final.
function HojaAbierta({ editado, anclas, cambios, alCerrarHoja }: PropsDeLaHoja) {
  return (
    <HojaDeItem
      titulo={editado ? editado.etiqueta : null}
      inicial={editado ?? itemNuevo(anclas)}
      anclas={anclas}
      alListo={(item) => {
        if (editado) cambios.guardarItem(editado.clave, { ...item, id: editado.id })
        else cambios.guardarItem(null, { ...item, id: null })
        alCerrarHoja()
      }}
      alCerrar={alCerrarHoja}
    />
  )
}

// Lo que se abre sobre la página del menú: el panel lateral de un ítem y la confirmación de
// quitar uno. Los dos cambian solo la lista; se publica con «Guardar cambios».
export function HojaYConfirmacion(props: Props) {
  const { abierto, aQuitar, cambios } = props
  const nombre = aQuitar ? aQuitar.etiqueta : ''
  return (
    <>
      {abierto && (
        <HojaAbierta
          key={abierto.item ? abierto.item.clave : 'nuevo'}
          editado={abierto.item}
          anclas={props.anclas}
          cambios={cambios}
          alCerrarHoja={props.alCerrarHoja}
        />
      )}
      <Confirmacion
        abierta={aQuitar !== null}
        titulo={`¿Quitar «${nombre}» del menú?`}
        texto="Deja de verse en la cabecera y en el menú del celular cuando guardes. La página o sección a la que lleva no se borra."
        accion="Quitar del menú"
        alConfirmar={() => {
          if (aQuitar) cambios.quitar(aQuitar.clave)
          props.alCerrarConfirmacion()
        }}
        alCerrar={props.alCerrarConfirmacion}
      />
    </>
  )
}
