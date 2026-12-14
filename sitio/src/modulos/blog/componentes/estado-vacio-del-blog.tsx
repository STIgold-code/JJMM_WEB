import Link from 'next/link'

import { Icono } from '@/compartido/componentes/iconos/icono'

import type { AccionDelBlogVacio } from '../dominio/presentacion-del-listado'
import estilos from './estado-vacio-del-blog.module.css'

export interface VacioDelBlog {
  // Texto del panel (`textoSinPublicaciones` de `pagina-del-blog`).
  texto: string
  acciones: readonly AccionDelBlogVacio[]
}

function Accion({ clave, texto, href }: AccionDelBlogVacio) {
  if (clave === 'whatsapp')
    return (
      <a className="boton boton-contacto" href={href}>
        <Icono nombre="whatsapp" />
        {texto}
      </a>
    )
  return (
    <Link className={`boton ${estilos.secundario}`} href={href}>
      {texto}
    </Link>
  )
}

// Listado sin publicaciones: el texto del panel y qué puede hacer quien llegó (escribir por
// WhatsApp o ir a la guía de clientes).
export function EstadoVacioDelBlog({ texto, acciones }: VacioDelBlog) {
  return (
    <div className={estilos.vacio}>
      <p className={estilos.texto}>{texto}</p>
      {acciones.length > 0 ? (
        <ul className={estilos.acciones}>
          {acciones.map((accion) => (
            <li key={accion.clave}>
              <Accion {...accion} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
