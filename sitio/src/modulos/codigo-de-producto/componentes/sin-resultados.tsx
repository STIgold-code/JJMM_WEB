import Link from 'next/link'

import { RUTA_DEL_BUSCADOR } from '../dominio/rutas'
import { ID_DEL_TITULO_DE_LA_VISTA } from './piezas-de-la-vista'
import estilos from './vista.module.css'

interface PropsSinResultados {
  consulta: string
  // Enlace de WhatsApp del sitio; sin él, no se ofrece.
  whatsapp: string | null
}

// Búsqueda sin resultados (S6): qué probar y a dónde ir.
export function SinResultados({ consulta, whatsapp }: PropsSinResultados) {
  return (
    <div className={estilos.vacio}>
      <h2 className="oculto" id={ID_DEL_TITULO_DE_LA_VISTA}>
        Resultados
      </h2>
      <h3>No encontramos «{consulta}»</h3>
      <p>
        El catálogo usa nombres genéricos, no marcas. Prueba con una palabra más general («bebida»
        en vez del nombre comercial) o recorre el catálogo por rubro.
      </p>
      <div className={estilos.acciones}>
        <Link className="boton boton-azul" href={RUTA_DEL_BUSCADOR}>
          Explorar por rubro
        </Link>
        {whatsapp ? (
          <a className={`boton ${estilos.borde}`} href={whatsapp} rel="noopener">
            Preguntar por WhatsApp
          </a>
        ) : null}
      </div>
    </div>
  )
}
