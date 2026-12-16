import Link from 'next/link'
import { Fragment } from 'react'

import { Icono } from '@/compartido/componentes/iconos/icono'

import type { VistaDelExplorador } from '../aplicacion/explorar-catalogo'
import { TEXTOS_DEL_CODIGO_DE_CLASE } from '../dominio/anatomia'
import type { HijoDelNivel, PasoDeRuta } from '../dominio/explorador'
import { RUTA_DEL_BUSCADOR, rutaDeNivel } from '../dominio/rutas'
import { BotonCopiar } from './boton-copiar'
import estilos from './explorador-del-catalogo.module.css'
import { ListaDeProductos } from './lista-de-productos'
import { BarraDeLaVista } from './piezas-de-la-vista'
import vista from './vista.module.css'

// «Todo el catálogo › 50 · … › 5020 · … › 502023 · …». El nivel actual va sin enlace.
function RutaDelExplorador({ ruta }: { ruta: readonly PasoDeRuta[] }) {
  return (
    <nav className={estilos.ruta} aria-label="Nivel del catálogo">
      <Link href={RUTA_DEL_BUSCADOR}>Todo el catálogo</Link>
      {ruta.map(({ clave, nombre }, posicion) => (
        <Fragment key={clave}>
          <Icono nombre="siguiente" />
          {posicion === ruta.length - 1 ? (
            <strong aria-current="page">{`${clave} · ${nombre}`}</strong>
          ) : (
            <Link href={rutaDeNivel(clave)}>{`${clave} · ${nombre}`}</Link>
          )}
        </Fragment>
      ))}
    </nav>
  )
}

function ListaDeNiveles({ hijos }: { hijos: readonly HijoDelNivel[] }) {
  return (
    <ul className={estilos.niveles}>
      {hijos.map(({ clave, nombre, cuantos }) => (
        <li key={clave}>
          <Link className={estilos.item} href={rutaDeNivel(clave)} prefetch={false}>
            <span className={estilos.cifra}>{clave}</span>
            <span>
              <strong>{nombre}</strong>
              <span className={estilos.cuantos}>{cuantos}</span>
            </span>
            <Icono nombre="siguiente" />
          </Link>
        </li>
      ))}
    </ul>
  )
}

function CodigoDeLaClase({ codigo }: { codigo: string }) {
  return (
    <div className={vista.recuadro}>
      <span className={vista.cifra}>{codigo}</span>
      <p>{TEXTOS_DEL_CODIGO_DE_CLASE.enLaClase}</p>
      <BotonCopiar codigo={codigo} />
    </div>
  )
}

// Explorador por niveles (S4): segmentos, familias, clases y los productos de una clase.
export function ExploradorDelCatalogo({ vista: datos }: { vista: VistaDelExplorador }) {
  return (
    <>
      {datos.ruta.length > 0 ? <RutaDelExplorador ruta={datos.ruta} /> : null}
      <BarraDeLaVista titulo={datos.titulo} conteo={datos.conteo} />
      {datos.tipo === 'niveles' ? (
        <ListaDeNiveles hijos={datos.hijos} />
      ) : (
        <>
          <CodigoDeLaClase codigo={datos.codigoDeClase} />
          <ListaDeProductos
            filas={datos.filas}
            siguiente={datos.siguiente}
            rutaBase={rutaDeNivel(datos.clave)}
          />
        </>
      )}
    </>
  )
}
