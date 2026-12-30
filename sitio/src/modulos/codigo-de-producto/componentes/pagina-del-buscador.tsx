import type { ReactNode } from 'react'

import { AvisoDeCopia } from '@/compartido/componentes/aviso-de-copia'
import { CompartirAlCierre } from '@/compartido/componentes/compartir/compartir-publicacion'
import type { PaginaParaCompartir } from '@/compartido/dominio/destinos-para-compartir'
import type { MigaVisible } from '@/modulos/blog/dominio/migas-del-blog'

import type { DescripcionDelCatalogo } from '../aplicacion/describir-catalogo'
import { CierreDelBuscador } from './cierre-del-buscador'
import { ComoSeLeeElCodigo } from './como-se-lee-el-codigo'
import { EncabezadoDelBuscador } from './encabezado-del-buscador'
import estilos from './pagina-del-buscador.module.css'
import { ID_DEL_TITULO_DE_LA_VISTA } from './piezas-de-la-vista'

interface PropsPaginaDelBuscador {
  migas: readonly MigaVisible[]
  consulta: string
  // Texto de la región `role="status"` (conteo de resultados); vacío en el explorador.
  estado: string
  whatsapp: string | null
  descripcion: DescripcionDelCatalogo
  // La vista actual (buscador, búsqueda o nivel), con su dirección absoluta.
  paraCompartir: PaginaParaCompartir
  // Resultados de la búsqueda o un nivel del explorador.
  children: ReactNode
}

// Página del buscador del código de producto (S7): encabezado con el buscador, la vista,
// compartir, «Cómo se lee el código» y el cierre con WhatsApp.
export function PaginaDelBuscador(props: PropsPaginaDelBuscador) {
  return (
    <>
      <EncabezadoDelBuscador migas={props.migas} consulta={props.consulta} />
      <section className={estilos.vista} aria-labelledby={ID_DEL_TITULO_DE_LA_VISTA}>
        <div className="contenedor">{props.children}</div>
        <p className="oculto" role="status">
          {props.estado}
        </p>
      </section>
      <div className={`contenedor ${estilos.compartir}`}>
        <CompartirAlCierre
          pagina={props.paraCompartir}
          titulo="¿Te sirvió el buscador?"
          texto="Compártelo con quien lo necesite."
        />
      </div>
      <ComoSeLeeElCodigo descripcion={props.descripcion} />
      <CierreDelBuscador whatsapp={props.whatsapp} />
      <AvisoDeCopia />
    </>
  )
}
