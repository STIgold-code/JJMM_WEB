'use client'

import { ArrowLeftRight, ExternalLink, Plus } from 'lucide-react'

import { type EquivalenciaDelPanel, RUTA_DEL_BUSCADOR } from '../../dominio/equivalencias'
import { CabeceraDePantalla } from '../comunes/cabecera-de-pantalla'
import { EstadoVacio } from '../comunes/estado-vacio'
import { usePanelAbierto } from '../comunes/use-panel-abierto'
import { Button } from '../ui/button'
import { HojaDeEquivalencia } from './hoja-de-equivalencia'
import { ListaDeEquivalencias } from './lista-de-equivalencias'

interface Props {
  equivalencias: EquivalenciaDelPanel[]
  // Lo decide el servidor con el rol de la sesión; la acción de borrar lo vuelve a comprobar.
  puedeEliminar: boolean
}

function Acciones({ alNueva }: { alNueva: () => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button asChild variant="outline" className="bg-card">
        <a href={RUTA_DEL_BUSCADOR} target="_blank" rel="noopener noreferrer">
          <ExternalLink aria-hidden="true" />
          Ver el buscador
          <span className="sr-only"> (se abre en otra pestaña)</span>
        </a>
      </Button>
      <Button type="button" onClick={alNueva}>
        <Plus aria-hidden="true" />
        Nueva equivalencia
      </Button>
    </div>
  )
}

// Pantalla «Buscador de códigos»: las equivalencias del buscador público del código de producto
// SUNAT, con buscador, «Nueva equivalencia» y el panel lateral para crear o editar.
export function PantallaDeEquivalencias({ equivalencias, puedeEliminar }: Props) {
  const panel = usePanelAbierto(equivalencias)
  return (
    <div className="max-w-[48rem]">
      <CabeceraDePantalla
        titulo="Buscador de códigos"
        bajada="Une palabras de uso diario con el término con que el catálogo de SUNAT registra el producto, para que el buscador las encuentre."
        accion={<Acciones alNueva={panel.abrirNuevo} />}
      />
      <section
        aria-label="Equivalencias del buscador"
        className="rounded-lg border bg-card text-card-foreground shadow-sm"
      >
        {equivalencias.length > 0 ? (
          <ListaDeEquivalencias equivalencias={equivalencias} alEditar={panel.abrir} />
        ) : (
          <EstadoVacio
            Icono={ArrowLeftRight}
            titulo="Todavía no hay equivalencias"
            texto="Aquí aparecerán las palabras de uso diario, como «gaseosa», con el término del catálogo que el buscador muestra en su lugar, como «refrescos». Agrega la primera con «Nueva equivalencia»."
          />
        )}
      </section>
      {panel.hayPanel && (
        <HojaDeEquivalencia
          key={panel.clave}
          equivalencia={panel.editado}
          puedeEliminar={puedeEliminar}
          alCerrar={panel.cerrar}
        />
      )}
    </div>
  )
}
