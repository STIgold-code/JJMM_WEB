'use client'

import { useState } from 'react'

import { guardarElMenuDelSitio } from '../../acciones/menu-del-sitio'
import { agregarFila, cambiarFila, moverFila, quitarFila } from '../../dominio/filas-editables'
import {
  hayCambiosEnElMenu,
  type ItemDelFormulario,
  type ItemGuardado,
  itemsDelFormulario,
  menuParaGuardar,
} from '../../dominio/menu-del-sitio'
import type { ErroresDelMenu } from '../../dominio/validacion-del-menu-del-sitio'
import { useEdicionDeGlobal } from '../comunes/use-edicion-de-global'
import { useFocoTrasMover } from '../comunes/use-foco-tras-mover'

type Items = ItemDelFormulario[]

export interface CambiosDelMenu {
  mover: (desde: number, hacia: number, paso?: -1 | 1) => void
  quitar: (clave: number) => void
  // `clave` nula agrega el ítem al final; si no, reemplaza al de esa clave.
  guardarItem: (clave: number | null, item: ItemGuardado) => void
}

// «Menú del sitio»: la lista se edita entera (ordenar, agregar, editar en el panel lateral,
// quitar) y se guarda con la barra, con la versión de la global que se cargó. Cualquier cambio en
// la lista borra los errores del servidor (eran por posición), salvo el aviso de que el menú
// cambió, que sigue hasta recargar.
export function useEdicionDelMenu(guardados: readonly ItemGuardado[], version: string | null) {
  const { raiz, edicion, desactualizada } = useEdicionDeGlobal<Items, ErroresDelMenu>({
    guardado: itemsDelFormulario(guardados),
    version,
    hayCambios: hayCambiosEnElMenu,
    guardarEnServidor: (items, actual) => guardarElMenuDelSitio(menuParaGuardar(items, actual)),
  })
  const [anuncio, setAnuncio] = useState('')
  const items = edicion.formulario
  const pedirFoco = useFocoTrasMover(items)
  const cambiar = (cambio: (actuales: Items) => Items) => {
    edicion.setFormulario(cambio)
    edicion.setErrores(({ desactualizada: d, general }) =>
      d ? { desactualizada: d, general } : {},
    )
  }
  const cambios: CambiosDelMenu = {
    mover: (desde, hacia, paso) => {
      const item = items[desde]
      if (!item || hacia < 0 || hacia >= items.length || desde === hacia) return
      setAnuncio(`${item.etiqueta}, posición ${hacia + 1} de ${items.length}`)
      if (paso) pedirFoco({ id: item.clave, paso })
      cambiar((actuales) => moverFila(actuales, desde, hacia))
    },
    quitar: (clave) => cambiar((actuales) => quitarFila(actuales, clave)),
    guardarItem: (clave, item) =>
      cambiar((actuales) =>
        clave === null
          ? agregarFila(actuales, (nueva) => ({ ...item, clave: nueva }))
          : cambiarFila(actuales, clave, item),
      ),
  }
  return { raiz, edicion, desactualizada, anuncio, cambios }
}
