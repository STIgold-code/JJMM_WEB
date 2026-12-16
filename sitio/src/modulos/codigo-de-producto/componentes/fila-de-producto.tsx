import { TEXTOS_DEL_CODIGO_DE_CLASE } from '../dominio/anatomia'
import type { FilaDeProducto as DatosDeFila } from '../dominio/fila-de-producto'
import type { Tramo } from '../dominio/resaltado'
import { idDeResultado } from '../dominio/rutas'
import { AnatomiaDelCodigo } from './anatomia-del-codigo'
import { BotonCopiar } from './boton-copiar'
import estilos from './lista-de-productos.module.css'

interface PropsFila {
  fila: DatosDeFila
  // Posición desde 1: «Mostrar 25 más» lleva la vista al primer resultado nuevo.
  posicion: number
}

function NombreResaltado({ tramos }: { tramos: readonly Tramo[] }) {
  return (
    <span className={estilos.nombre}>
      {tramos.map(({ texto, resaltado }, indice) =>
        resaltado ? <mark key={indice}>{texto}</mark> : <span key={indice}>{texto}</span>,
      )}
    </span>
  )
}

// Un resultado (S3). Se abre con <details>, así la anatomía del código se ve también sin
// JavaScript. «Copiar» queda fuera del <summary> para no anidar controles.
export function FilaDeProducto({ fila, posicion }: PropsFila) {
  return (
    <li className={estilos.fila} id={idDeResultado(posicion)}>
      <details className={estilos.detalles}>
        <summary className={estilos.abrir}>
          <span className={estilos.cifra}>{fila.codigo}</span>
          <NombreResaltado tramos={fila.tramos} />
          <span className={estilos.camino}>{fila.camino}</span>
        </summary>
        <div className={estilos.detalle}>
          <AnatomiaDelCodigo partes={fila.anatomia} enlazada />
          <p className={estilos.alterno}>
            {TEXTOS_DEL_CODIGO_DE_CLASE.enElDetalle}
            <span className={estilos.cifraDeClase}>{fila.codigoDeClase}</span>
            <BotonCopiar codigo={fila.codigoDeClase} />
          </p>
        </div>
      </details>
      <BotonCopiar codigo={fila.codigo} className={estilos.copiarFila} />
    </li>
  )
}
