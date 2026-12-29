'use client'

import type { TipoDeDestino } from '@/compartido/dominio/destino-de-enlace'

import type { AnclaDelInicio } from '../../dominio/anclas-del-inicio'
import { destinoRoto } from '../../dominio/menu-del-sitio'
import { Campo } from '../comunes/campo'
import { Selector } from '../comunes/selector'

interface Props {
  tipo: TipoDeDestino
  destino: string
  anclas: readonly AnclaDelInicio[]
  error?: string
  alCambiar: (destino: string) => void
}

// Páginas que existen en el sitio, como sugerencia al escribir una ruta.
const PAGINAS_DEL_SITIO = ['/', '/blog', '/blog/herramientas/codigo-de-producto-sunat'] as const

const AYUDAS = {
  interna: 'Una página de este sitio, empezando con /. Por ejemplo / o /blog.',
  externa: 'La dirección completa del otro sitio, empezando con https://',
} as const

// Una sección del inicio se elige de la lista de anclas que existen. Si el ítem apunta a una que
// ya no existe, la lista no la ofrece y se pide elegir otra.
function Seccion({ destino, anclas, error, alCambiar }: Omit<Props, 'tipo'>) {
  const opciones = anclas.map(({ ancla, titulo }) => ({
    valor: `#${ancla}`,
    texto: `${titulo} (#${ancla})`,
  }))
  const roto = destinoRoto({ tipo: 'seccion', destino }, anclas)
  const rota = roto && destino ? `Hoy apunta a ${destino}, que no existe. Elige una sección.` : null
  return (
    <Selector
      id="item-destino"
      etiqueta="Sección"
      valor={roto ? '' : destino}
      opciones={roto ? [{ valor: '', texto: 'Elige una sección' }, ...opciones] : opciones}
      ayuda={
        anclas.length > 0
          ? 'Solo aparecen las secciones que tienen ancla. Se la pones al editar la sección, en Página de inicio.'
          : 'Ninguna sección del inicio tiene ancla todavía: elige «Página del sitio» u «Otro sitio».'
      }
      error={error ?? rota ?? undefined}
      alCambiar={alCambiar}
    />
  )
}

// «A dónde lleva»: la sección elegida de la lista, o la dirección escrita de una página del sitio
// o de otro sitio.
export function DestinoDelItem(props: Props) {
  const { tipo, destino, error, alCambiar } = props
  if (tipo === 'seccion') return <Seccion {...props} />
  return (
    <>
      <Campo
        id="item-destino"
        etiqueta="Dirección"
        required
        maxLength={500}
        inputMode="url"
        list={tipo === 'interna' ? 'item-paginas-del-sitio' : undefined}
        placeholder={tipo === 'externa' ? 'https://sigefact.pse.pe/' : '/blog'}
        ayuda={AYUDAS[tipo]}
        value={destino}
        error={error}
        onChange={(evento) => alCambiar(evento.target.value)}
      />
      <datalist id="item-paginas-del-sitio">
        {PAGINAS_DEL_SITIO.map((pagina) => (
          <option key={pagina} value={pagina} />
        ))}
      </datalist>
    </>
  )
}
