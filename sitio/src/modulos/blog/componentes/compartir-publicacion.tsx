import { Icono } from '@/compartido/componentes/iconos/icono'

import {
  REDES_PARA_COMPARTIR,
  type PublicacionParaCompartir,
} from '../dominio/compartir-publicacion'
import { BotonCompartirNativo } from './boton-compartir-nativo'
import { BotonCopiarEnlace } from './boton-copiar-enlace'
import estilos from './compartir-publicacion.module.css'
import { EnlaceParaCompartir, PRESENTACION_PARA_COMPARTIR } from './enlace-para-compartir'

interface PropsDeCompartir {
  publicacion: PublicacionParaCompartir
}

// Compartir, bajo el encabezado: en escritorio es un riel que acompaña la lectura; en pantallas
// chicas, una fila. Los botones solo llevan ícono y su nombre va como texto oculto.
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

// Compartir, al cierre del artículo: los mismos destinos con su nombre a la vista.
export function CompartirAlCierre({ publicacion }: PropsDeCompartir) {
  return (
    <aside className={estilos.cierre} aria-labelledby="titulo-compartir">
      <h2 id="titulo-compartir">¿Te sirvió esta publicación?</h2>
      <p>Compártela con quien la necesite.</p>
      <ul>
        {REDES_PARA_COMPARTIR.map((red) => (
          <li key={red}>
            <EnlaceParaCompartir red={red} publicacion={publicacion} className={estilos.conTexto}>
              <Icono nombre={PRESENTACION_PARA_COMPARTIR[red].icono} />
              {PRESENTACION_PARA_COMPARTIR[red].nombre}
            </EnlaceParaCompartir>
          </li>
        ))}
        <li>
          <BotonCopiarEnlace
            enlace={publicacion.url}
            className={estilos.conTexto}
            claseCopiado={estilos.listo}
            conTexto
          />
        </li>
      </ul>
    </aside>
  )
}
