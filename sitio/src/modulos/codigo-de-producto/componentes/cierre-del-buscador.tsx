import { Icono } from '@/compartido/componentes/iconos/icono'

import estilos from './cierre-del-buscador.module.css'

// «¿No encuentras tu producto?» (S7). Ofrece escribir por WhatsApp: sin celular configurado en el
// sitio, la sección no se dibuja.
export function CierreDelBuscador({ whatsapp }: { whatsapp: string | null }) {
  if (!whatsapp) return null
  return (
    <section className={`${estilos.cierre} oscuro`} aria-labelledby="titulo-cierre">
      <div className={`contenedor ${estilos.fila}`}>
        <div>
          <h2 id="titulo-cierre">¿No encuentras tu producto?</h2>
          <p>Cuéntanos qué vendes y te decimos qué código le corresponde.</p>
        </div>
        <a className={`boton ${estilos.whatsapp}`} href={whatsapp} rel="noopener">
          <Icono nombre="whatsapp" />
          Escríbenos por WhatsApp
        </a>
      </div>
    </section>
  )
}
