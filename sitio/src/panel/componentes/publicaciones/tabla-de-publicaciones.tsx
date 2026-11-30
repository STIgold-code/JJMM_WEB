import Link from 'next/link'

import { formatearFechaDePublicacion } from '@/modulos/blog/dominio/fecha-de-publicacion'

import type { FilaDePublicaciones } from '../../aplicacion/consultar-publicaciones'
import { estaPublicada } from '../../dominio/estado-de-publicacion'
import { rutaDeLaPublicacion } from '../../dominio/publicaciones'
import { MiniaturaDeImagen } from '../comunes/miniatura-de-imagen'
import { Button } from '../ui/button'
import { EliminarPublicacion } from './eliminar-publicacion'
import { InsigniaDePublicacion } from './insignia-de-publicacion'

const CELDA = 'px-4 py-[0.7rem] max-sm:p-0'

function Fecha({ fila }: { fila: FilaDePublicaciones }) {
  const fecha =
    estaPublicada(fila.estado) && fila.fecha ? formatearFechaDePublicacion(fila.fecha) : null
  if (!fecha) return <span>Sin publicar</span>
  return <time dateTime={fecha.iso}>{fecha.texto}</time>
}

function Principal({ fila }: { fila: FilaDePublicaciones }) {
  const secundario = [fila.categoria ?? 'Sin categoría', ...(fila.conImagen ? [] : ['sin imagen'])]
  return (
    <div className="flex min-w-0 items-center gap-3">
      <MiniaturaDeImagen
        url={fila.imagen?.url ?? null}
        alt=""
        sizes="4rem"
        className="w-16 flex-none rounded-md border"
      />
      <div className="grid min-w-0 leading-[1.35]">
        <strong className="truncate font-[650]">{fila.titulo || 'Sin título'}</strong>
        <span className="truncate text-[0.8125rem] text-muted-foreground">
          {secundario.join(' · ')}
        </span>
      </div>
    </div>
  )
}

function Fila({ fila, puedeEliminar }: { fila: FilaDePublicaciones; puedeEliminar: boolean }) {
  const titulo = fila.titulo || 'Sin título'
  return (
    <tr className="border-b last:border-b-0 hover:bg-[#f8fafd] max-sm:grid max-sm:grid-cols-[minmax(0,1fr)_auto] max-sm:gap-x-3 max-sm:gap-y-2 max-sm:px-4 max-sm:py-[0.85rem]">
      <td className={CELDA}>
        <Principal fila={fila} />
      </td>
      <td className={`${CELDA} max-sm:col-start-2 max-sm:row-start-1 max-sm:self-center`}>
        <InsigniaDePublicacion estado={fila.estado} />
      </td>
      <td className={`${CELDA} whitespace-nowrap text-muted-foreground`}>
        <Fecha fila={fila} />
      </td>
      <td className={`${CELDA} text-right max-sm:col-start-2 max-sm:text-right`}>
        <div className="inline-flex items-center gap-1">
          <Button asChild variant="outline" size="sm" className="bg-card">
            <Link href={rutaDeLaPublicacion(fila.id)} aria-label={`Editar «${titulo}»`}>
              Editar
            </Link>
          </Button>
          {puedeEliminar && (
            <EliminarPublicacion id={fila.id} titulo={titulo} estado={fila.estado} en="fila" />
          )}
        </div>
      </td>
    </tr>
  )
}

interface Props {
  filas: FilaDePublicaciones[]
  puedeEliminar: boolean
  textoVacio: string
}

export function TablaDePublicaciones({ filas, puedeEliminar, textoVacio }: Props) {
  return (
    <table className="w-full border-collapse text-sm max-sm:block">
      <thead className="max-sm:hidden">
        <tr className="border-b text-left text-[0.8125rem] whitespace-nowrap text-muted-foreground">
          <th scope="col" className="px-4 py-[0.6rem] font-semibold">
            Publicación
          </th>
          <th scope="col" className="px-4 py-[0.6rem] font-semibold">
            Estado
          </th>
          <th scope="col" className="px-4 py-[0.6rem] font-semibold">
            Fecha
          </th>
          <th scope="col" className="px-4 py-[0.6rem] text-right font-semibold">
            <span className="sr-only">Acciones</span>
          </th>
        </tr>
      </thead>
      <tbody className="max-sm:block">
        {filas.map((fila) => (
          <Fila key={fila.id} fila={fila} puedeEliminar={puedeEliminar} />
        ))}
        {filas.length === 0 && (
          <tr className="max-sm:block">
            <td colSpan={4} className="px-4 py-10 text-center text-muted-foreground max-sm:block">
              {textoVacio}
            </td>
          </tr>
        )}
      </tbody>
    </table>
  )
}
