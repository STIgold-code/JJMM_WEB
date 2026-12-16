import Link from 'next/link'

import type { MigaVisible } from '@/modulos/blog/dominio/migas-del-blog'

import { rutaDeBusqueda } from '../dominio/rutas'
import { CampoDeBusqueda } from './campo-de-busqueda'
import estilos from './encabezado-del-buscador.module.css'

// Búsquedas de ejemplo: enlaces reales a `?q=`, así funcionan sin JavaScript.
const EJEMPLOS = ['gaseosa', 'arroz', 'servicios de contabilidad', 'laptop', '5020'] as const

interface PropsEncabezado {
  migas: readonly MigaVisible[]
  consulta: string
}

function Migas({ migas }: { migas: readonly MigaVisible[] }) {
  return (
    <nav className={estilos.migas} aria-label="Ruta de navegación">
      <ol>
        {migas.map(({ nombre, ruta }) => (
          <li key={nombre}>
            {ruta ? <Link href={ruta}>{nombre}</Link> : <span aria-current="page">{nombre}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}

// Encabezado con el buscador (S2, S7).
export function EncabezadoDelBuscador({ migas, consulta }: PropsEncabezado) {
  return (
    <section className={`${estilos.encabezado} oscuro`} aria-labelledby="titulo-del-buscador">
      <div className="contenedor">
        <Migas migas={migas} />
        <h1 id="titulo-del-buscador" className={estilos.titulo}>
          Encuentra el código de producto SUNAT
        </h1>
        <p className={estilos.introduccion}>
          Escribe lo que vendes o un código y copia el número de 8 dígitos que va en tu factura o
          boleta electrónica.
        </p>
        <CampoDeBusqueda consulta={consulta} />
        <div className={estilos.ejemplos}>
          <span id="rotulo-ejemplos">Prueba con:</span>
          <ul aria-labelledby="rotulo-ejemplos">
            {EJEMPLOS.map((ejemplo) => (
              <li key={ejemplo}>
                <Link href={rutaDeBusqueda(ejemplo)} scroll={false}>
                  {ejemplo}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
