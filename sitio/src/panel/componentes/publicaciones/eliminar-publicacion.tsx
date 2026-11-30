'use client'

import { Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'

import { eliminarLaPublicacion } from '../../acciones/publicaciones'
import { type EstadoDePublicacion, estaPublicada } from '../../dominio/estado-de-publicacion'
import { RUTA_DE_PUBLICACIONES } from '../../dominio/publicaciones'
import { Confirmacion } from '../comunes/confirmacion'
import { avisarResultado } from '../mensajes/avisos'
import { Button } from '../ui/button'

interface Props {
  id: number
  titulo: string
  estado: EstadoDePublicacion
  // `fila`: botón con ícono en el listado. `edicion`: botón con texto; al eliminar vuelve al listado.
  en: 'fila' | 'edicion'
}

const textoDelBorrado = (estado: EstadoDePublicacion) =>
  estaPublicada(estado)
    ? 'Deja de verse en el blog y se borra su historial. Si solo quieres retirarla, despublícala. No se puede deshacer.'
    : 'Se borra el borrador y su historial. No se puede deshacer.'

function Disparador({
  en,
  titulo,
  alPulsar,
}: Pick<Props, 'en' | 'titulo'> & { alPulsar: () => void }) {
  if (en === 'fila')
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={`Eliminar «${titulo}»`}
        onClick={alPulsar}
      >
        <Trash2 aria-hidden="true" />
      </Button>
    )
  return (
    <Button
      type="button"
      variant="outline"
      onClick={alPulsar}
      className="border-destructive/40 bg-card text-destructive hover:bg-error-fondo hover:text-destructive"
    >
      <Trash2 aria-hidden="true" />
      Eliminar publicación
    </Button>
  )
}

// Al pie de la edición: qué pasa al eliminar y el botón (solo para el administrador).
export function SeccionParaEliminar(props: Omit<Props, 'en'>) {
  return (
    <section
      aria-label="Eliminar la publicación"
      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card px-5 py-4 shadow-sm"
    >
      <p className="text-[0.8125rem] text-muted-foreground">
        Se borra con su historial. Para retirarla del blog sin borrarla, despublícala.
      </p>
      <EliminarPublicacion {...props} en="edicion" />
    </section>
  )
}

// «Eliminar publicación», solo para el administrador (la acción lo vuelve a comprobar), con su
// confirmación en un diálogo propio.
export function EliminarPublicacion({ id, titulo, estado, en }: Props) {
  const router = useRouter()
  const [abierta, setAbierta] = useState(false)
  const [eliminando, iniciar] = useTransition()
  const confirmar = () =>
    iniciar(async () => {
      const resultado = await eliminarLaPublicacion(id)
      avisarResultado(resultado)
      setAbierta(false)
      if (resultado.ok && en === 'edicion') router.push(RUTA_DE_PUBLICACIONES)
    })
  return (
    <>
      <Disparador en={en} titulo={titulo} alPulsar={() => setAbierta(true)} />
      <Confirmacion
        abierta={abierta}
        titulo={`¿Eliminar «${titulo || 'esta publicación'}»?`}
        texto={textoDelBorrado(estado)}
        accion={eliminando ? 'Eliminando…' : 'Eliminar publicación'}
        ocupada={eliminando}
        alConfirmar={confirmar}
        alCerrar={() => setAbierta(false)}
      />
    </>
  )
}
