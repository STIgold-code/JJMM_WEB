import Link from 'next/link'

import type { ParteDelCodigo } from '../dominio/anatomia'
import { rutaDeNivel } from '../dominio/rutas'
import estilos from './anatomia-del-codigo.module.css'

interface PropsAnatomia {
  partes: readonly ParteDelCodigo[]
  // En un resultado cada nivel lleva a su página y las piezas entran escalonadas; en la guía no.
  enlazada: boolean
}

function Cuerpo({ anteriores, par, rotulo, nombre }: ParteDelCodigo) {
  return (
    <>
      <span className={estilos.par}>
        <small>{anteriores}</small>
        {par}
      </span>
      <span className={estilos.rotulo}>{rotulo}</span>
      <span className={estilos.que}>{nombre}</span>
    </>
  )
}

function Parte({ parte, enlazada }: { parte: ParteDelCodigo; enlazada: boolean }) {
  if (enlazada && parte.esNivel)
    return (
      <Link
        className={estilos.nivel}
        href={rutaDeNivel(parte.clave)}
        prefetch={false}
        aria-label={`${parte.rotulo} ${parte.clave}: ${parte.nombre}. Ver todo lo que contiene`}
      >
        <Cuerpo {...parte} />
      </Link>
    )
  return (
    <div className={parte.esNivel ? estilos.nivel : `${estilos.nivel} ${estilos.final}`}>
      <Cuerpo {...parte} />
    </div>
  )
}

// Los 8 dígitos de dos en dos: segmento, familia, clase y producto (S3).
export function AnatomiaDelCodigo({ partes, enlazada }: PropsAnatomia) {
  return (
    <ol className={enlazada ? `${estilos.anatomia} ${estilos.animada}` : estilos.anatomia}>
      {partes.map((parte, posicion) => (
        <li key={parte.clave} style={{ animationDelay: `${posicion * 60}ms` }}>
          <Parte parte={parte} enlazada={enlazada} />
        </li>
      ))}
    </ol>
  )
}
