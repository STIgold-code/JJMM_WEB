'use client'

import { useState } from 'react'

import { type EstadoDePublicacion, estaPublicada } from '../../dominio/estado-de-publicacion'
import { Confirmacion } from '../comunes/confirmacion'
import { Button } from '../ui/button'

interface Props {
  estado: EstadoDePublicacion | null
  titulo: string
  sucio: boolean
  guardando: boolean
  alGuardarBorrador: () => void
  alDespublicar: () => void
}

function Estado({ sucio, estado }: Pick<Props, 'sucio' | 'estado'>) {
  if (sucio)
    return (
      <span className="mr-auto inline-flex items-center gap-[0.45rem] text-sm font-[650] text-pendiente before:size-2 before:rounded-full before:bg-pendiente-solido before:content-[''] max-sm:w-full">
        Cambios sin guardar
      </span>
    )
  return (
    <span className="mr-auto text-sm text-muted-foreground max-sm:w-full">
      {estado === null ? 'Todavía no se guarda.' : 'Sin cambios.'}
    </span>
  )
}

function Despublicar(props: Pick<Props, 'titulo' | 'guardando' | 'alDespublicar'>) {
  const [confirmando, setConfirmando] = useState(false)
  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="bg-card max-sm:flex-1"
        disabled={props.guardando}
        onClick={() => setConfirmando(true)}
      >
        Despublicar
      </Button>
      <Confirmacion
        abierta={confirmando}
        titulo={`¿Despublicar «${props.titulo.trim() || 'esta publicación'}»?`}
        texto="Deja de verse en el blog y vuelve a borrador. No se borra: puedes publicarla de nuevo cuando quieras."
        accion="Despublicar"
        destructiva={false}
        alConfirmar={() => {
          setConfirmando(false)
          props.alDespublicar()
        }}
        alCerrar={() => setConfirmando(false)}
      />
    </>
  )
}

// Barra fija al pie, como en la maqueta: estado de los cambios, «Despublicar» (con confirmación),
// «Guardar borrador» (solo con cambios) y «Publicar» o «Publicar cambios», que envía el formulario.
export function BarraDeLaPublicacion(props: Props) {
  const { estado, sucio, guardando } = props
  const publicada = estado !== null && estaPublicada(estado)
  const nadaQuePublicar = estado === 'publicada' && !sucio
  return (
    <div className="sticky bottom-0 z-15 mt-6 flex flex-wrap items-center justify-end gap-3 rounded-lg border bg-white/96 px-4 py-[0.85rem] shadow-md">
      <p aria-live="polite" className="contents">
        <Estado sucio={sucio} estado={estado} />
      </p>
      {publicada && <Despublicar {...props} />}
      <Button
        type="button"
        variant="outline"
        className="bg-card max-sm:flex-1"
        disabled={!sucio || guardando}
        onClick={props.alGuardarBorrador}
      >
        {guardando ? 'Guardando…' : 'Guardar borrador'}
      </Button>
      <Button
        type="submit"
        className="hover:bg-primary-hover max-sm:flex-1"
        disabled={nadaQuePublicar || guardando}
      >
        {publicada ? 'Publicar cambios' : 'Publicar'}
      </Button>
    </div>
  )
}
