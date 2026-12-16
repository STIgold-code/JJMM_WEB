import type { ResultadoDeBusqueda } from '../aplicacion/buscar-codigos'
import { RUTA_DEL_BUSCADOR } from '../dominio/rutas'
import { ListaDeProductos } from './lista-de-productos'
import { AvisoDeTermino, BarraDeLaVista, NivelOfrecido } from './piezas-de-la-vista'
import { SinResultados } from './sin-resultados'

interface PropsResultados {
  resultado: ResultadoDeBusqueda
  whatsapp: string | null
}

// Resultados de una búsqueda (S2, S5, S6): conteo, avisos, filas y «Mostrar 25 más».
export function ResultadosDeBusqueda({ resultado, whatsapp }: PropsResultados) {
  const { consulta, aviso, nivel } = resultado
  const conResultados = resultado.total > 0
  return (
    <>
      {conResultados ? <BarraDeLaVista titulo="Resultados" conteo={resultado.conteo} /> : null}
      {aviso ? <AvisoDeTermino aviso={aviso} /> : null}
      {nivel ? <NivelOfrecido nivel={nivel} /> : null}
      {conResultados ? (
        <ListaDeProductos
          filas={resultado.filas}
          siguiente={resultado.siguiente}
          rutaBase={RUTA_DEL_BUSCADOR}
          consulta={consulta}
        />
      ) : (
        <SinResultados consulta={consulta} whatsapp={whatsapp} />
      )}
    </>
  )
}
