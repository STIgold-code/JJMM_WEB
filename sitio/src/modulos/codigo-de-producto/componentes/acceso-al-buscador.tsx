import Link from 'next/link'

import { NOMBRE_DEL_BUSCADOR, RUTA_DEL_BUSCADOR } from '../dominio/rutas'
import estilos from './acceso-al-buscador.module.css'
import { IconoLupa } from './iconos-del-buscador'

// Entrada al buscador desde el listado del blog: sin ella la herramienta solo se alcanza con su
// dirección.
export function AccesoAlBuscador() {
  return (
    <aside className={`${estilos.acceso} oscuro`} aria-labelledby="titulo-acceso-al-buscador">
      <div className={estilos.texto}>
        <p className={estilos.rotulo}>Herramienta gratuita</p>
        <h2 id="titulo-acceso-al-buscador">{NOMBRE_DEL_BUSCADOR}: encuentra el tuyo</h2>
        <p>
          Escribe lo que vendes y copia el código de 8 dígitos que va en tu factura o boleta
          electrónica.
        </p>
      </div>
      <Link className={`boton ${estilos.boton}`} href={RUTA_DEL_BUSCADOR}>
        <IconoLupa />
        Buscar un código
      </Link>
    </aside>
  )
}
