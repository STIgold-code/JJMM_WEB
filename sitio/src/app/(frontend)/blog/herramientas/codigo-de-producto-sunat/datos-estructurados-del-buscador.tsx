import { DatosEstructurados } from '@/compartido/componentes/datos-estructurados'
import { migasDeNavegacion } from '@/compartido/dominio/json-ld'
import { urlDelSitio } from '@/compartido/infraestructura/url-del-sitio-configurada'
import { obtenerMarcoDelBuscador } from '@/modulos/codigo-de-producto/componentes/obtener-codigo-de-producto'
import type { PasoDeRuta } from '@/modulos/codigo-de-producto/dominio/explorador'
import { migasDeDatos } from '@/modulos/codigo-de-producto/dominio/migas-del-buscador'

// Contenedor: BreadcrumbList del buscador y de cada nivel (Inicio › Blog › Código de producto
// SUNAT › niveles). Sin el nombre del estudio, que sale del panel, no se publica.
export async function DatosEstructuradosDelBuscador({ ruta }: { ruta: readonly PasoDeRuta[] }) {
  const { nombreDelSitio, tituloDelBlog } = await obtenerMarcoDelBuscador()
  if (!nombreDelSitio) return null
  const migas = migasDeDatos(nombreDelSitio, tituloDelBlog, ruta)
  return <DatosEstructurados datos={migasDeNavegacion(urlDelSitio(), migas)} />
}
