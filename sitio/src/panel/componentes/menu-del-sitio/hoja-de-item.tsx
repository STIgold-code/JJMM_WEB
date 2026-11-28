'use client'

import { TIPOS_DE_DESTINO } from '@/compartido/dominio/destino-de-enlace'

import type { AnclaDelInicio } from '../../dominio/anclas-del-inicio'
import { NOMBRES_DE_DESTINO } from '../../dominio/menu-del-sitio'
import { LARGO_MAXIMO_DE_ETIQUETA } from '../../dominio/validacion-del-menu-del-sitio'
import { Campo } from '../comunes/campo'
import { FilaVisible } from '../comunes/fila-visible'
import { FiltrosSegmentados } from '../comunes/filtros-segmentados'
import { HojaDeEdicion } from '../comunes/hoja-de-edicion'
import { SelectorDeImagen } from '../comunes/selector-de-imagen'
import { DestinoDelItem } from './destino-del-item'
import { type FormularioDelItem, useFormularioDelItem } from './use-formulario-del-item'

interface Props {
  // `null`: «Nuevo ítem del menú».
  titulo: string | null
  inicial: FormularioDelItem
  anclas: readonly AnclaDelInicio[]
  alListo: (item: FormularioDelItem) => void
  alCerrar: () => void
}

const OPCIONES_DE_TIPO = TIPOS_DE_DESTINO.map((valor) => ({
  valor,
  texto: NOMBRES_DE_DESTINO[valor],
}))

type Edicion = ReturnType<typeof useFormularioDelItem>

function Tipo({ formulario, cambiarTipo }: Pick<Edicion, 'formulario' | 'cambiarTipo'>) {
  return (
    <div className="grid gap-[0.4rem]">
      <span id="item-tipo-etiqueta" className="text-sm font-semibold">
        A dónde lleva
      </span>
      <FiltrosSegmentados
        aria-labelledby="item-tipo-etiqueta"
        opciones={OPCIONES_DE_TIPO}
        actual={formulario.tipo}
        alElegir={cambiarTipo}
      />
    </div>
  )
}

function Campos({ edicion, anclas }: { edicion: Edicion; anclas: Props['anclas'] }) {
  const { formulario, errores, cambiar } = edicion
  return (
    <>
      <Campo
        id="item-etiqueta"
        etiqueta="Texto del enlace"
        required
        maxLength={LARGO_MAXIMO_DE_ETIQUETA}
        value={formulario.etiqueta}
        error={errores.etiqueta}
        onChange={(evento) => cambiar('etiqueta', evento.target.value)}
      />
      <Tipo formulario={formulario} cambiarTipo={edicion.cambiarTipo} />
      <DestinoDelItem
        tipo={formulario.tipo}
        destino={formulario.destino}
        anclas={anclas}
        error={errores.destino}
        alCambiar={(destino) => cambiar('destino', destino)}
      />
      <FilaVisible
        id="item-nueva-pestana"
        etiqueta="Abrir en una pestaña nueva"
        visible={formulario.nuevaPestana}
        ayuda="Úsalo para otros sitios, como SIGEFact, así el visitante no pierde el tuyo."
        alCambiar={(nueva) => cambiar('nuevaPestana', nueva)}
      />
      <SelectorDeImagen
        id="item-logo"
        etiqueta="Logo en lugar del texto"
        opcional
        valor={formulario.imagen}
        alCambiar={(imagen) => cambiar('imagen', imagen)}
        ayuda="Opcional. En la cabecera se muestra el logo en vez del texto, como el de SIGEFact. El texto sigue siendo lo que leen los lectores de pantalla."
      />
    </>
  )
}

// Panel lateral de un ítem del menú (maqueta): texto, a dónde lleva (una sección del inicio se
// elige de la lista, así el enlace no se rompe), pestaña nueva y logo. «Listo» lo deja en la lista;
// se publica con «Guardar cambios».
export function HojaDeItem({ titulo, inicial, anclas, alListo, alCerrar }: Props) {
  const edicion = useFormularioDelItem(inicial, anclas, alListo)
  return (
    <HojaDeEdicion
      abierta
      alCerrar={alCerrar}
      titulo={titulo ? `Editar «${titulo}»` : 'Nuevo ítem del menú'}
      descripcion="Los cambios se publican cuando pulses «Guardar cambios» en la página."
      sucio={edicion.sucio}
      guardando={false}
      textoDeGuardar="Listo"
      alGuardar={edicion.listo}
    >
      <Campos edicion={edicion} anclas={anclas} />
    </HojaDeEdicion>
  )
}
