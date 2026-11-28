import type { TipoDeDestino } from '@/compartido/dominio/destino-de-enlace'

import type { AnclaDelInicio } from './anclas-del-inicio'
import type { Aviso } from './respuesta-al-mensaje'
import { RUTA_DEL_INICIO } from './rutas-del-panel'
import type { ImagenElegida } from './selector-de-imagen'

// «Menú del sitio» (global `navegacion`), solo del administrador: los enlaces de la cabecera y del
// menú del celular, en orden. Se edita la lista entera y se guarda con la barra.
export const RUTA_DEL_MENU_DEL_SITIO = `${RUTA_DEL_INICIO}/menu-del-sitio`

export const NOMBRES_DE_DESTINO: Readonly<Record<TipoDeDestino, string>> = {
  seccion: 'Sección del inicio',
  interna: 'Página del sitio',
  externa: 'Otro sitio',
}

// Un ítem guardado, tal como lo lee el adaptador. `id` es el de su fila en Payload: con él se
// conserva al guardar lo que el panel no edita de esa fila.
export interface ItemGuardado {
  id: string | null
  etiqueta: string
  tipo: TipoDeDestino
  destino: string
  nuevaPestana: boolean
  imagen: ImagenElegida | null
}

// En el formulario cada ítem lleva una `clave` estable para la lista de React; no se guarda.
export interface ItemDelFormulario extends ItemGuardado {
  clave: number
}

// Lo que muestra la pantalla: el menú, las anclas del inicio que se pueden elegir y la marca para
// la vista previa de la cabecera.
export interface DatosDelMenuDelSitio {
  items: ItemGuardado[]
  anclas: AnclaDelInicio[]
  // `updatedAt` de la global que se cargó (`null`: nunca se guardó).
  actualizadoEn: string | null
  marca: { nombre: string; logo: ImagenElegida | null; sello: ImagenElegida | null }
}

export const itemsDelFormulario = (guardados: readonly ItemGuardado[]): ItemDelFormulario[] =>
  guardados.map((item, indice) => ({ ...item, clave: indice + 1 }))

// Lo que el navegador manda a la acción: la lista en orden, las imágenes como ids.
export const menuParaGuardar = (
  items: readonly ItemDelFormulario[],
  actualizadoEn: string | null,
) => ({
  actualizadoEn,
  items: items.map(({ clave: _, imagen, ...item }) => ({ ...item, imagen: imagen?.id ?? null })),
})

const claveDelMenu = (items: readonly ItemDelFormulario[]): string =>
  JSON.stringify(menuParaGuardar(items, null).items)

export function hayCambiosEnElMenu(
  original: readonly ItemDelFormulario[],
  actual: readonly ItemDelFormulario[],
): boolean {
  return claveDelMenu(original) !== claveDelMenu(actual)
}

// Un ítem nuevo lleva a la primera sección con ancla (como la maqueta); sin ninguna, al inicio.
export function itemNuevo(anclas: readonly AnclaDelInicio[]): ItemGuardado {
  const [primera] = anclas
  return {
    id: null,
    etiqueta: '',
    tipo: primera ? 'seccion' : 'interna',
    destino: primera ? `#${primera.ancla}` : '/',
    nuevaPestana: false,
    imagen: null,
  }
}

// Una sección cuyo ancla ya no existe en el inicio: el enlace no lleva a ninguna parte.
export function destinoRoto(
  item: Pick<ItemGuardado, 'tipo' | 'destino'>,
  anclas: readonly AnclaDelInicio[],
): boolean {
  return item.tipo === 'seccion' && !anclas.some(({ ancla }) => `#${ancla}` === item.destino)
}

export function detalleDelItem(item: ItemGuardado): string {
  return [
    NOMBRES_DE_DESTINO[item.tipo],
    item.destino,
    item.nuevaPestana ? 'pestaña nueva' : null,
    item.imagen ? 'con logo' : null,
  ]
    .filter(Boolean)
    .join(' · ')
}

export const AVISO_DEL_MENU: Aviso = {
  titulo: 'Menú guardado',
  detalle: 'La cabecera y el menú del celular ya muestran los cambios.',
}

export const ERROR_MENU_CAMBIADO =
  'Alguien guardó cambios en el menú del sitio mientras editabas. Recarga la página para ver lo último; tus cambios no se guardaron.'
export const ERROR_DATOS_DEL_MENU =
  'No se pudo guardar: algún ítem del menú tiene datos que no son válidos. Revísalos e inténtalo de nuevo.'
