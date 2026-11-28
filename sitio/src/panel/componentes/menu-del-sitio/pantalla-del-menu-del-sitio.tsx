'use client'

import { Plus } from 'lucide-react'
import { useState } from 'react'

import {
  type DatosDelMenuDelSitio,
  ERROR_MENU_CAMBIADO,
  type ItemDelFormulario,
} from '../../dominio/menu-del-sitio'
import { AvisoDeSalida } from '../comunes/aviso-de-salida'
import { BarraDeGuardado } from '../comunes/barra-de-guardado'
import { CabeceraDePantalla } from '../comunes/cabecera-de-pantalla'
import { useFocoDeListaEditable } from '../comunes/use-foco-de-lista-editable'
import { AvisoDePaginaCambiada } from '../pagina-de-inicio/aviso-de-pagina-cambiada'
import { Button } from '../ui/button'
import { idDeEditarItem } from './fila-de-item'
import { HojaYConfirmacion } from './hoja-y-confirmacion'
import { NotasDelMenu } from './notas-del-menu'
import { TarjetaDeItems } from './tarjeta-de-items'
import { useEdicionDelMenu } from './use-edicion-del-menu'
import { VistaPreviaDelMenu } from './vista-previa-del-menu'

const ID_DE_NUEVO = 'nuevo-item'

type Edicion = ReturnType<typeof useEdicionDelMenu>

interface PropsDelContenido {
  datos: DatosDelMenuDelSitio
  edicion: Edicion['edicion']
  cambios: Edicion['cambios']
  alNuevo: () => void
  alEditar: (item: ItemDelFormulario) => void
  alQuitar: (item: ItemDelFormulario) => void
}

// Lo que va dentro del formulario, sobre la barra de guardado.
function Contenido({ datos, edicion, cambios, alNuevo, alEditar, alQuitar }: PropsDelContenido) {
  const items = edicion.formulario
  return (
    <>
      <CabeceraDePantalla
        titulo="Menú del sitio"
        bajada="Los enlaces de la cabecera y del menú del celular, en el orden en que se muestran."
        accion={
          <Button id={ID_DE_NUEVO} type="button" onClick={alNuevo}>
            <Plus aria-hidden="true" />
            Nuevo ítem
          </Button>
        }
      />
      {edicion.errores.desactualizada && <AvisoDePaginaCambiada texto={ERROR_MENU_CAMBIADO} />}
      <div className="mb-6">
        <VistaPreviaDelMenu items={items} anclas={datos.anclas} marca={datos.marca} />
      </div>
      <NotasDelMenu items={items} anclas={datos.anclas} />
      <TarjetaDeItems
        {...{ items, cambios, alEditar, alQuitar }}
        anclas={datos.anclas}
        errores={edicion.errores.item}
      />
    </>
  )
}

// El anuncio de los cambios de orden, la barra de guardado al pie y el aviso al salir con cambios.
function Guardado({ edicion, anuncio }: Pick<Edicion, 'edicion' | 'anuncio'>) {
  return (
    <>
      <p aria-live="assertive" className="sr-only">
        {anuncio}
      </p>
      <BarraDeGuardado
        sucio={edicion.sucio}
        guardando={edicion.guardando}
        guardadoRecien={edicion.guardadoRecien}
        alDescartar={edicion.descartar}
      />
      <AvisoDeSalida sucio={edicion.sucio} />
    </>
  )
}

// «Menú del sitio» (maqueta aprobada): vista previa de la cabecera, avisos, la lista de ítems
// (ordenar, editar en el panel lateral, quitar con confirmación) y la barra de guardado. El panel
// lateral y la confirmación van fuera del formulario: su envío no guarda la página.
export function PantallaDelMenuDelSitio({ datos }: { datos: DatosDelMenuDelSitio }) {
  const { raiz, edicion, anuncio, cambios } = useEdicionDelMenu(datos.items, datos.actualizadoEn)
  const [abierto, setAbierto] = useState<{ item: ItemDelFormulario | null } | null>(null)
  const [aQuitar, setAQuitar] = useState<ItemDelFormulario | null>(null)
  useFocoDeListaEditable(
    edicion.formulario.map((i) => i.clave),
    idDeEditarItem,
    ID_DE_NUEVO,
  )
  return (
    <>
      <form
        ref={raiz}
        noValidate
        onSubmit={(evento) => {
          evento.preventDefault()
          if (evento.target === evento.currentTarget) edicion.guardar()
        }}
      >
        <Contenido
          {...{ datos, edicion, cambios }}
          alNuevo={() => setAbierto({ item: null })}
          alEditar={(item) => setAbierto({ item })}
          alQuitar={setAQuitar}
        />
        <Guardado edicion={edicion} anuncio={anuncio} />
      </form>
      <HojaYConfirmacion
        {...{ abierto, aQuitar, cambios }}
        anclas={datos.anclas}
        alCerrarHoja={() => setAbierto(null)}
        alCerrarConfirmacion={() => setAQuitar(null)}
      />
    </>
  )
}
