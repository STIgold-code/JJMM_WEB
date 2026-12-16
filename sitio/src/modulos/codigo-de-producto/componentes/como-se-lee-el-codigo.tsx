import Link from 'next/link'

import type { DescripcionDelCatalogo } from '../aplicacion/describir-catalogo'
import { TEXTOS_DEL_CODIGO_DE_CLASE } from '../dominio/anatomia'
import { RUTA_DE_LA_GUIA, RUTA_DEL_EXCEL } from '../dominio/rutas'
import { AnatomiaDelCodigo } from './anatomia-del-codigo'
import estilos from './como-se-lee-el-codigo.module.css'

// «Cómo se lee el código» (S7): el ejemplo 50202306, la guía completa y la fuente con las cifras.
export function ComoSeLeeElCodigo({ descripcion }: { descripcion: DescripcionDelCatalogo }) {
  return (
    <section className={estilos.guia} aria-labelledby="titulo-guia">
      <div className="contenedor">
        <h2 id="titulo-guia">Cómo se lee el código</h2>
        <p className={estilos.entrada}>
          Los 8 dígitos se leen de dos en dos. Cada par afina el anterior: del rubro general al
          producto exacto. {TEXTOS_DEL_CODIGO_DE_CLASE.enLaGuia}
        </p>
        {descripcion.ejemplo.length > 0 ? (
          <div className={estilos.ejemplo}>
            <AnatomiaDelCodigo partes={descripcion.ejemplo} enlazada={false} />
          </div>
        ) : null}
        <div className={estilos.acciones}>
          <Link className="boton boton-azul" href={RUTA_DE_LA_GUIA}>
            Leer la guía completa
          </Link>
          {/* Archivo estático: un enlace normal, sin la navegación de Next. */}
          <a className={`boton ${estilos.descarga}`} href={RUTA_DEL_EXCEL} download>
            Descargar en Excel
          </a>
        </div>
        <p className={estilos.fuente}>{descripcion.fuente}</p>
      </div>
    </section>
  )
}
