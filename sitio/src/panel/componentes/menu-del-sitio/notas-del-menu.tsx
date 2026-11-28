import { TriangleAlert } from 'lucide-react'

import type { AnclaDelInicio } from '../../dominio/anclas-del-inicio'
import { destinoRoto, type ItemDelFormulario } from '../../dominio/menu-del-sitio'

const NOTA =
  'mb-4 flex items-start gap-3 rounded-md border border-pendiente-borde bg-pendiente-fondo px-4 py-3 text-sm text-pendiente'

function Nota({ texto }: { texto: string }) {
  return (
    <p className={NOTA}>
      <TriangleAlert aria-hidden="true" className="mt-[0.1rem] size-4 shrink-0" />
      {texto}
    </p>
  )
}

// Avisos de la maqueta: un ítem que lleva a una sección que ya no existe (no se puede guardar así)
// y un menú vacío (se puede guardar: la cabecera se dibuja sin enlaces).
export function NotasDelMenu({
  items,
  anclas,
}: {
  items: readonly ItemDelFormulario[]
  anclas: readonly AnclaDelInicio[]
}) {
  const rotos = items.filter((item) => destinoRoto(item, anclas)).length
  return (
    <>
      {rotos > 0 && (
        <Nota texto="Hay un ítem que lleva a una sección que no existe. Edítalo y elige una de las secciones del inicio." />
      )}
      {items.length === 0 && (
        <Nota texto="El menú no tiene ítems: si guardas así, la cabecera y el menú del celular se ven solo con la marca." />
      )}
    </>
  )
}
