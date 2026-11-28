import type { Navegacion } from '@/payload-types'

import type { ResultadoDeGlobal } from '../aplicacion/escritura-de-globales'
import type { RepositorioDeEscrituraDelMenu } from '../aplicacion/guardar-menu-del-sitio'
import { anclasDelInicio } from '../dominio/anclas-del-inicio'
import type { DatosDelMenuDelSitio, ItemGuardado } from '../dominio/menu-del-sitio'
import type { ItemValidado, MenuValidado } from '../dominio/validacion-del-menu-del-sitio'
import { estaDesactualizada } from '../dominio/version-de-global'
import { aImagenElegida, type SeccionDePayload } from './bloque-de-carrusel-payload'
import { escribirDocumento } from './errores-de-payload'
import { imagenesExistentes } from './imagenes-existentes-payload'
import type { SesionDeAdministrador } from './sesion-del-panel'

type ItemDePayload = NonNullable<Navegacion['items']>[number]

const aItemGuardado = (item: ItemDePayload): ItemGuardado => ({
  id: item.id ?? null,
  etiqueta: item.etiqueta,
  tipo: item.tipo,
  destino: item.destino ?? '',
  nuevaPestana: item.abrirEnNuevaPestana === true,
  imagen: aImagenElegida(item.imagen),
})

const textoDe = (seccion: SeccionDePayload, campo: 'ancla' | 'titulo'): string | null => {
  const valor: unknown = Reflect.get(seccion, campo)
  return typeof valor === 'string' ? valor : null
}

const anclasDe = (secciones: readonly SeccionDePayload[] | null | undefined) =>
  anclasDelInicio(
    (secciones ?? []).map((s) => ({ ancla: textoDe(s, 'ancla'), titulo: textoDe(s, 'titulo') })),
  )

// Un ítem que ya existía conserva su fila (id y cualquier campo que el panel no edite); uno nuevo
// se escribe sin id y Payload le da uno.
function itemAEscribir(item: ItemValidado, guardados: readonly ItemDePayload[]) {
  const campos = {
    etiqueta: item.etiqueta,
    tipo: item.tipo,
    destino: item.destino,
    abrirEnNuevaPestana: item.nuevaPestana,
    imagen: item.imagen,
  }
  const guardado = item.id === null ? undefined : guardados.find((g) => g.id === item.id)
  return guardado ? { ...guardado, ...campos } : campos
}

// Adaptador de Payload de «Menú del sitio». Solo acepta la sesión del administrador y escribe con
// sus permisos (`overrideAccess: false`; la global también lo exige). Las anclas salen de la página
// de inicio guardada, nunca del navegador. El hook de la global invalida la caché del sitio.
export function crearRepositorioDelMenu(sesion: SesionDeAdministrador) {
  const { payload, usuario } = sesion
  const permisos = { overrideAccess: false, user: usuario } as const
  const leerAnclas = async () => {
    const inicio = await payload.findGlobal({ slug: 'pagina-de-inicio', depth: 0, ...permisos })
    return anclasDe(inicio.secciones)
  }
  const actualizar = async (menu: MenuValidado): Promise<ResultadoDeGlobal> => {
    const guardada = await payload.findGlobal({ slug: 'navegacion', depth: 0, ...permisos })
    if (estaDesactualizada(guardada.updatedAt ?? null, menu.actualizadoEn))
      return { estado: 'desactualizada' }
    const items = menu.items.map((item) => itemAEscribir(item, guardada.items ?? []))
    const escritura = await escribirDocumento(() =>
      payload.updateGlobal({ slug: 'navegacion', data: { items }, depth: 0, ...permisos }),
    )
    if (escritura.estado !== 'hecho') return escritura
    return { estado: 'hecho', actualizadoEn: escritura.documento.updatedAt ?? '' }
  }
  const repositorio: RepositorioDeEscrituraDelMenu = {
    leerAnclas,
    imagenesExistentes: (ids) => imagenesExistentes(payload, permisos, ids),
    actualizar,
  }
  return { ...repositorio, leer: () => leerPantalla(sesion, permisos) }
}

// `depth: 1` trae los logos de los ítems y de la marca para sus miniaturas.
async function leerPantalla(
  { payload }: SesionDeAdministrador,
  permisos: { overrideAccess: false; user: SesionDeAdministrador['usuario'] },
): Promise<DatosDelMenuDelSitio> {
  const [navegacion, inicio, configuracion] = await Promise.all([
    payload.findGlobal({ slug: 'navegacion', depth: 1, ...permisos }),
    payload.findGlobal({ slug: 'pagina-de-inicio', depth: 0, ...permisos }),
    payload.findGlobal({ slug: 'configuracion-del-sitio', depth: 1, ...permisos }),
  ])
  // Una configuración que nunca se guardó llega sin marca.
  const marca: Partial<typeof configuracion.marca> | undefined = configuracion.marca
  return {
    items: (navegacion.items ?? []).map(aItemGuardado),
    anclas: anclasDe(inicio.secciones),
    actualizadoEn: navegacion.updatedAt ?? null,
    marca: {
      nombre: marca?.nombreComercial ?? '',
      logo: aImagenElegida(marca?.logo),
      sello: aImagenElegida(marca?.sello),
    },
  }
}
