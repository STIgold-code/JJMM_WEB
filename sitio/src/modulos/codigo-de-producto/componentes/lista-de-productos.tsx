import Link from 'next/link'

import type { FilaDeProducto as DatosDeFila } from '../dominio/fila-de-producto'
import type { SiguientePagina } from '../dominio/paginado'
import { rutaConConsulta } from '../dominio/rutas'
import { FilaDeProducto } from './fila-de-producto'
import estilos from './lista-de-productos.module.css'

interface PropsListaDeProductos {
  filas: readonly DatosDeFila[]
  siguiente: SiguientePagina | null
  // Página donde se piden más: el buscador (con `consulta`) o una clase.
  rutaBase: string
  consulta?: string
}

// Resultados de 25 en 25. «Mostrar 25 más» es un enlace (`?cantidad=50#resultado-26`): funciona
// sin JavaScript y lleva la vista al primer resultado nuevo.
export function ListaDeProductos({ filas, siguiente, rutaBase, consulta }: PropsListaDeProductos) {
  return (
    <>
      <ul className={estilos.lista}>
        {filas.map((fila, indice) => (
          <FilaDeProducto key={fila.codigo} fila={fila} posicion={indice + 1} />
        ))}
      </ul>
      {siguiente ? (
        <div className={estilos.mas}>
          <Link
            className={`boton ${estilos.borde}`}
            href={rutaConConsulta(rutaBase, {
              q: consulta,
              cantidad: siguiente.cantidad,
              ancla: siguiente.primera,
            })}
            prefetch={false}
          >
            Mostrar {siguiente.faltan} más
          </Link>
        </div>
      ) : null}
    </>
  )
}
