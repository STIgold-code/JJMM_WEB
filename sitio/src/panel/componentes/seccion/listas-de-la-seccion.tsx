import Link from 'next/link'

import type { ContextoDeSeccion } from '../../aplicacion/consultar-seccion-del-inicio'
import { DESCRIPCIONES_DE_SECCION } from '../../dominio/seccion-del-inicio'
import { Button } from '../ui/button'

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

const enumerar = (nombres: readonly string[]) =>
  nombres.length > 1 ? `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}` : (nombres[0] ?? '')

// Título y resumen de la tarjeta que lleva a la pantalla de la lista (maqueta), con los datos
// reales; `null` si la sección no muestra ninguna lista.
function resumen(contexto: ContextoDeSeccion): { titulo: string; texto: string } | null {
  switch (contexto.tipo) {
    case 'servicios':
      return {
        titulo: `Las ${plural(contexto.areas.length, 'área', 'áreas')}`,
        texto: 'Nombre, descripción, lo que incluye y el gajo de cada área.',
      }
    case 'planes':
      return {
        titulo: 'Planes y filas',
        texto: `${plural(contexto.planes, 'plan', 'planes')}, ${plural(contexto.filas, 'fila', 'filas')}. Qué incluye cada plan se marca en su edición.`,
      }
    case 'por-que-elegirnos':
      return {
        titulo: 'Valores',
        texto: `${plural(contexto.valores.length, 'valor', 'valores')}: ${enumerar(contexto.valores.map((v) => v.nombre))}.`,
      }
    case 'clientes':
      return {
        titulo: 'Logotipos',
        texto: `${plural(contexto.logos.length, 'cliente visible', 'clientes visibles')}; ${contexto.porConfirmar} con el nombre por confirmar.`,
      }
    case 'contacto':
      return {
        titulo: 'Sedes',
        texto: contexto.sedes.length
          ? `Una pestaña por sede visible: ${enumerar(contexto.sedes)}.`
          : 'Ninguna sede está visible: la sección muestra solo el formulario.',
      }
    default:
      return null
  }
}

// Tarjeta que lleva a la pantalla donde se edita la lista que muestra la sección (áreas, planes,
// valores, clientes, sedes): aquí no se duplican.
export function ListasDeLaSeccion({ contexto }: { contexto: ContextoDeSeccion }) {
  const datos = resumen(contexto)
  if (!datos) return null
  return (
    <section
      aria-labelledby="titulo-listas"
      className="flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-card px-5 py-4 shadow-sm"
    >
      <div className="grid min-w-0 flex-1 basis-60 gap-0.5">
        <h2 id="titulo-listas" className="text-[1.0625rem] leading-[1.35] font-[650]">
          {datos.titulo}
        </h2>
        <p className="text-sm text-muted-foreground">{datos.texto}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {DESCRIPCIONES_DE_SECCION[contexto.tipo].irA.map((destino) => (
          <Button key={destino.ruta} asChild variant="outline" className="bg-card">
            <Link href={destino.ruta}>{destino.texto}</Link>
          </Button>
        ))}
      </div>
    </section>
  )
}
