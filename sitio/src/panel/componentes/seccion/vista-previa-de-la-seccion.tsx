import type { ContextoDeSeccion } from '../../aplicacion/consultar-seccion-del-inicio'
import type { FormularioDeSeccion } from '../../dominio/formulario-de-seccion'
import { MarcoDeVistaPrevia } from '../comunes/marco-de-vista-previa'
import { VistaPrevia as VistaDePlanes } from '../planes/vista-previa'
import { VistaPreviaDeValores } from '../valores/vista-previa-de-valores'
import { VistaDeClientes, VistaDeContacto } from './vistas-de-clientes-y-contacto'
import { EncabezadoDeVista, VistaDeQuienesSomos, VistaDeServicios } from './vistas-de-textos'

interface Props {
  formulario: FormularioDeSeccion
  contexto: ContextoDeSeccion
}

const recortado = (texto: string) => texto.trim() || null

// Lo propio de cada tipo, con lo que se está escribiendo y los datos reales de sus listas.
function Contenido({ formulario, contexto }: Props) {
  const { contenido } = formulario
  if (contenido.tipo === 'quienes-somos')
    return <VistaDeQuienesSomos cifras={contenido.cifras} presentacion={contenido.presentacion} />
  if (contenido.tipo === 'servicios' && contexto.tipo === 'servicios')
    return (
      <VistaDeServicios
        rueda={contenido.imagenDeLaRueda}
        areas={contexto.areas}
        boton={contenido.textoDelBoton}
      />
    )
  if (contenido.tipo === 'clientes' && contexto.tipo === 'clientes')
    return <VistaDeClientes logos={contexto.logos} />
  if (contenido.tipo === 'contacto' && contexto.tipo === 'contacto')
    return <VistaDeContacto sedes={contexto.sedes} contenido={contenido} />
  return null
}

// Vista previa de la sección en el sitio, con lo que se está escribiendo (versión del panel). Los
// planes y los valores reutilizan las vistas previas de sus propias pantallas.
export function VistaPreviaDeLaSeccion({ formulario, contexto }: Props) {
  const { encabezado, contenido } = formulario
  const titulo = encabezado.titulo.trim() || 'Sin título'
  if (contenido.tipo === 'planes' && contexto.tipo === 'planes') {
    const textos = {
      titulo,
      bajada: recortado(encabezado.bajada),
      encabezado: contenido.encabezadoDeCaracteristicas.trim() || 'Qué incluye',
      textoDelBoton: contenido.textoDelBoton.trim() || 'Botón sin texto',
      notaAlPie: recortado(contenido.notaAlPie),
    }
    return <VistaDePlanes vista={contexto.vista} textos={textos} />
  }
  if (contenido.tipo === 'por-que-elegirnos' && contexto.tipo === 'por-que-elegirnos')
    return (
      <VistaPreviaDeValores
        valores={contexto.valores}
        textos={{ titulo, bajada: recortado(encabezado.bajada) }}
      />
    )
  return (
    <MarcoDeVistaPrevia titulo={`Vista previa: «${titulo}» en el sitio`}>
      <EncabezadoDeVista titulo={encabezado.titulo} bajada={encabezado.bajada} />
      <Contenido formulario={formulario} contexto={contexto} />
    </MarcoDeVistaPrevia>
  )
}
