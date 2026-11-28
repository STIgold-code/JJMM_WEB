import type { ContextoDeSeccion } from '../aplicacion/consultar-seccion-del-inicio'
import { nombrePorConfirmar } from '../dominio/clientes'
import { formularioDeFilas, vistaPreviaDeFilas } from '../dominio/filas-de-la-tabla'
import type { TipoDeSeccionEditable } from '../dominio/seccion-del-inicio'
import { nombreCorto } from '../dominio/sedes'
import { crearRepositorioDeClientes } from './clientes-payload'
import { crearLecturaDeAreas } from './lectura-de-areas-payload'
import { crearLecturaDePlanes } from './lectura-de-planes-payload'
import { crearLecturaDeSedes } from './lectura-de-sedes-payload'
import type { SesionDelPanel } from './sesion-del-panel'
import { crearRepositorioDeValores } from './valores-payload'

// Los datos reales que muestra cada sección (áreas, planes, valores, clientes, sedes), con los
// adaptadores de sus propias pantallas: misma Local API, mismos permisos de quien entra.
async function deServicios(sesion: SesionDelPanel): Promise<ContextoDeSeccion> {
  const areas = await crearLecturaDeAreas(sesion).listarAreas()
  return {
    tipo: 'servicios',
    areas: areas.map(({ codigo, nombreCorto }) => ({ codigo, nombreCorto })),
  }
}

async function dePlanes(sesion: SesionDelPanel): Promise<ContextoDeSeccion> {
  const lectura = crearLecturaDePlanes(sesion)
  const [planes, caracteristicas, inclusiones] = await Promise.all([
    lectura.listarPlanes(),
    lectura.listarCaracteristicas(),
    lectura.listarInclusiones(),
  ])
  const vista = vistaPreviaDeFilas(planes, inclusiones, formularioDeFilas(caracteristicas))
  return { tipo: 'planes', vista, planes: planes.length, filas: caracteristicas.length }
}

async function deValores(sesion: SesionDelPanel): Promise<ContextoDeSeccion> {
  return {
    tipo: 'por-que-elegirnos',
    valores: await crearRepositorioDeValores(sesion).listarValores(),
  }
}

// Como el sitio: solo los clientes visibles, en su orden.
async function deClientes(sesion: SesionDelPanel): Promise<ContextoDeSeccion> {
  const visibles = (await crearRepositorioDeClientes(sesion).listarClientes()).filter(
    (cliente) => cliente.visible,
  )
  return {
    tipo: 'clientes',
    logos: visibles.map(({ id, nombre, logo }) => ({ id, nombre, logo })),
    porConfirmar: visibles.filter((cliente) => nombrePorConfirmar(cliente.nombre)).length,
  }
}

// Una pestaña por sede visible, en su orden.
async function deContacto(sesion: SesionDelPanel): Promise<ContextoDeSeccion> {
  const sedes = await crearLecturaDeSedes(sesion).listarSedes()
  return {
    tipo: 'contacto',
    sedes: sedes.filter((sede) => sede.visible).map((sede) => nombreCorto(sede.nombre)),
  }
}

const LECTURAS: Readonly<
  Record<TipoDeSeccionEditable, (sesion: SesionDelPanel) => Promise<ContextoDeSeccion>>
> = {
  'quienes-somos': async () => ({ tipo: 'quienes-somos' }),
  servicios: deServicios,
  planes: dePlanes,
  'por-que-elegirnos': deValores,
  clientes: deClientes,
  contacto: deContacto,
}

export function contextoDeSeccion(
  sesion: SesionDelPanel,
  tipo: TipoDeSeccionEditable,
): Promise<ContextoDeSeccion> {
  return LECTURAS[tipo](sesion)
}
