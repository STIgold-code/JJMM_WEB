import type { DatosDeLaGuia } from '../../aplicacion/consultar-guia'
import type { TextosDePaginaGuardados } from '../../dominio/textos-de-pagina'
import { CabeceraDePantalla } from '../comunes/cabecera-de-pantalla'
import { BotonDeTextosDePagina } from '../textos-de-pagina/boton-de-textos-de-pagina'
import { SeccionDeAvisos } from './seccion-de-avisos'
import { SeccionDeVencimientos } from './seccion-de-vencimientos'
import { SeccionDelCronograma } from './seccion-del-cronograma'

interface Props extends DatosDeLaGuia {
  // Lo decide el servidor con el rol de la sesión; cada acción de borrar lo vuelve a comprobar.
  puedeEliminar: boolean
  // Año en curso en Lima: el que propone un cronograma nuevo.
  anioActual: number
  // Títulos, introducción y SEO de /guia (global `guia-de-clientes`), en su panel lateral.
  textos: TextosDePaginaGuardados
}

// Pantalla «Guía de clientes» (presentación): todo lo que muestra /guia en una sola página
// (L4 f), con una parte por tarjeta y su ancla (#avisos, #vencimientos, #cronograma).
export function PantallaDeLaGuia({ avisos, vencimientos, cronogramas, ...props }: Props) {
  return (
    <>
      <CabeceraDePantalla
        titulo="Guía de clientes"
        bajada="Todo lo que muestra la página /guia del sitio: los avisos de cierre, los vencimientos y el cronograma de SUNAT."
        accion={<BotonDeTextosDePagina guardados={props.textos} />}
      />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
        <SeccionDeAvisos avisos={avisos} puedeEliminar={props.puedeEliminar} />
        <SeccionDeVencimientos vencimientos={vencimientos} puedeEliminar={props.puedeEliminar} />
        <SeccionDelCronograma
          cronogramas={cronogramas}
          anioActual={props.anioActual}
          puedeEliminar={props.puedeEliminar}
        />
      </div>
    </>
  )
}
