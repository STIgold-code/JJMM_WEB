import { Icono } from '@/compartido/componentes/iconos/icono'
import {
  REDES_PARA_COMPARTIR,
  type PaginaParaCompartir,
} from '@/compartido/dominio/destinos-para-compartir'

import { BotonCompartirNativo } from './boton-compartir-nativo'
import { BotonCopiarEnlace } from './boton-copiar-enlace'
import estilos from './compartir-publicacion.module.css'
import { EnlaceParaCompartir, PRESENTACION_PARA_COMPARTIR } from './enlace-para-compartir'

interface PropsDeCompartir {
  publicacion: PaginaParaCompartir
}

// Compartir, bajo el encabezado de una publicación: en escritorio es un riel que acompaña la
// lectura; en pantallas chicas, una fila. Los botones solo llevan ícono y su nombre va oculto.
// El elemento que lo contiene debe ser `position: relative`.
export function CompartirArriba({ publicacion }: PropsDeCompartir) {
  return (
    <nav className={estilos.riel} aria-label="Compartir esta publicación">
      <div className={estilos.fila}>
        <span className={estilos.rotulo} aria-hidden="true">
          <Icono nombre="compartir" />
          <span>Compartir</span>
        </span>
        <BotonCompartirNativo publicacion={publicacion} className={estilos.nativo} />
        <ul>
          {REDES_PARA_COMPARTIR.map((red) => (
            <li key={red}>
              <EnlaceParaCompartir red={red} publicacion={publicacion} className={estilos.accion}>
                <Icono nombre={PRESENTACION_PARA_COMPARTIR[red].icono} />
                <span className="oculto">{PRESENTACION_PARA_COMPARTIR[red].accion}</span>
              </EnlaceParaCompartir>
            </li>
          ))}
          <li className={estilos.aparte}>
            <BotonCopiarEnlace
              enlace={publicacion.url}
              className={estilos.accion}
              claseCopiado={estilos.listo}
            />
          </li>
        </ul>
      </div>
    </nav>
  )
}

interface PropsDeCompartirAlCierre {
  // Lo que se comparte: su título y su dirección absoluta.
  pagina: PaginaParaCompartir
  titulo: string
  texto: string
}

// Compartir, al cierre de una página: los mismos destinos con su nombre a la vista.
export function CompartirAlCierre({ pagina, titulo, texto }: PropsDeCompartirAlCierre) {
  return (
    <aside className={estilos.cierre} aria-labelledby="titulo-compartir">
      <h2 id="titulo-compartir">{titulo}</h2>
      <p>{texto}</p>
      <ul>
        {REDES_PARA_COMPARTIR.map((red) => (
          <li key={red}>
            <EnlaceParaCompartir red={red} publicacion={pagina} className={estilos.conTexto}>
              <Icono nombre={PRESENTACION_PARA_COMPARTIR[red].icono} />
              {PRESENTACION_PARA_COMPARTIR[red].nombre}
            </EnlaceParaCompartir>
          </li>
        ))}
        <li>
          <BotonCopiarEnlace
            enlace={pagina.url}
            className={estilos.conTexto}
            claseCopiado={estilos.listo}
            conTexto
          />
        </li>
      </ul>
    </aside>
  )
}
