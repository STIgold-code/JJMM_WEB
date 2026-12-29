import * as migration_20261127_140109_inicial from './20261127_140109_inicial'
import * as migration_20261127_164725_contacto_quitar_canales_y_sede_del_mapa from './20261127_164725_contacto_quitar_canales_y_sede_del_mapa'
import * as migration_20261127_164736_contacto_sedes_v5 from './20261127_164736_contacto_sedes_v5'
import * as migration_20261127_233245_planes_visible from './20261127_233245_planes_visible'
import * as migration_20261216_222346_equivalencias_de_producto from './20261216_222346_equivalencias_de_producto'
import * as migration_20261229_180420_quitar_guia_del_menu from './20261229_180420_quitar_guia_del_menu'
import * as migration_20261229_210000_borrar_tablas_de_la_guia from './20261229_210000_borrar_tablas_de_la_guia'

export const migrations = [
  {
    up: migration_20261127_140109_inicial.up,
    down: migration_20261127_140109_inicial.down,
    name: '20261127_140109_inicial',
  },
  {
    up: migration_20261127_164725_contacto_quitar_canales_y_sede_del_mapa.up,
    down: migration_20261127_164725_contacto_quitar_canales_y_sede_del_mapa.down,
    name: '20261127_164725_contacto_quitar_canales_y_sede_del_mapa',
  },
  {
    up: migration_20261127_164736_contacto_sedes_v5.up,
    down: migration_20261127_164736_contacto_sedes_v5.down,
    name: '20261127_164736_contacto_sedes_v5',
  },
  {
    up: migration_20261127_233245_planes_visible.up,
    down: migration_20261127_233245_planes_visible.down,
    name: '20261127_233245_planes_visible',
  },
  {
    up: migration_20261216_222346_equivalencias_de_producto.up,
    down: migration_20261216_222346_equivalencias_de_producto.down,
    name: '20261216_222346_equivalencias_de_producto',
  },
  {
    up: migration_20261229_180420_quitar_guia_del_menu.up,
    down: migration_20261229_180420_quitar_guia_del_menu.down,
    name: '20261229_180420_quitar_guia_del_menu',
  },
  {
    up: migration_20261229_210000_borrar_tablas_de_la_guia.up,
    down: migration_20261229_210000_borrar_tablas_de_la_guia.down,
    name: '20261229_210000_borrar_tablas_de_la_guia',
  },
]
