'use client'

import type { SeccionLeidaParaEditar } from '../../aplicacion/consultar-seccion-del-inicio'
import type { ErroresDeSeccion } from '../../dominio/errores-de-seccion'
import { type FormularioDeSeccion, formularioDeSeccion } from '../../dominio/formulario-de-seccion'
import { ERROR_DESACTUALIZADA, RUTA_DE_LA_PAGINA_DE_INICIO } from '../../dominio/pagina-de-inicio'
import { DESCRIPCIONES_DE_SECCION, type SeccionParaEditar } from '../../dominio/seccion-del-inicio'
import { AvisoDeSalida } from '../comunes/aviso-de-salida'
import { BarraDeGuardado } from '../comunes/barra-de-guardado'
import { CabeceraDeEdicion } from '../comunes/cabecera-de-edicion'
import { AvisoDePaginaCambiada } from '../pagina-de-inicio/aviso-de-pagina-cambiada'
import { CifrasDeLaSeccion } from './cifras-de-la-seccion'
import { RuedaDeLaSeccion, TextosDeLaTabla } from './campos-propios-de-la-seccion'
import { EncabezadoDeLaSeccion } from './encabezado-de-la-seccion'
import {
  CanalesDeLaSeccion,
  FormularioDeContactoDeLaSeccion,
} from './formulario-de-contacto-de-la-seccion'
import { ListasDeLaSeccion } from './listas-de-la-seccion'
import { PresentacionDeLaSeccion } from './presentacion-de-la-seccion'
import { type CambiosDeSeccion, useEdicionDeSeccion } from './use-edicion-de-seccion'
import { VistaPreviaDeLaSeccion } from './vista-previa-de-la-seccion'

interface Props {
  datos: SeccionLeidaParaEditar
  // Lo decide el servidor con el rol: solo el administrador edita el menú del sitio.
  puedeEditarElMenu: boolean
}

interface PropsDeContenido {
  formulario: FormularioDeSeccion
  seccion: SeccionParaEditar
  errores: ErroresDeSeccion
  cambios: CambiosDeSeccion
  reinicio: number
}

// Las tarjetas propias de cada tipo (solo los campos reales de su bloque).
function TarjetasPropias({ formulario, errores, cambios, reinicio }: PropsDeContenido) {
  const { contenido } = formulario
  const props = { errores, cambios }
  if (contenido.tipo === 'quienes-somos')
    return (
      <>
        <CifrasDeLaSeccion cifras={contenido.cifras} {...props} />
        <PresentacionDeLaSeccion
          presentacion={contenido.presentacion}
          reinicio={reinicio}
          {...props}
        />
      </>
    )
  if (contenido.tipo === 'servicios') return <RuedaDeLaSeccion contenido={contenido} {...props} />
  if (contenido.tipo === 'planes') return <TextosDeLaTabla contenido={contenido} {...props} />
  if (contenido.tipo !== 'contacto') return null
  return (
    <>
      <FormularioDeContactoDeLaSeccion contenido={contenido} {...props} />
      <CanalesDeLaSeccion contenido={contenido} {...props} />
    </>
  )
}

// Las tarjetas a la izquierda y la vista previa a la derecha (debajo en pantallas angostas).
function Columnas({ datos, puedeEditarElMenu, ...props }: Props & PropsDeContenido) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 amplio:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
        <EncabezadoDeLaSeccion
          encabezado={props.formulario.encabezado}
          anclaGuardada={props.seccion.encabezado.ancla?.trim() ?? ''}
          enlaces={datos.enlaces}
          puedeEditarElMenu={puedeEditarElMenu}
          errores={props.errores}
          cambios={props.cambios}
        />
        <TarjetasPropias {...props} />
        <ListasDeLaSeccion contexto={datos.contexto} />
      </div>
      <VistaPreviaDeLaSeccion formulario={props.formulario} contexto={datos.contexto} />
    </div>
  )
}

// Edición de una sección del inicio en una sola página (maqueta aprobada): encabezado con su
// ancla, los campos propios del bloque, la tarjeta que lleva a su lista y la vista previa, con la
// barra de guardado y aviso al salir con cambios.
export function EdicionDeSeccion({ datos, puedeEditarElMenu }: Props) {
  const { seccion } = datos
  const { raiz, edicion, cambios, errores, desactualizada, reinicio } = useEdicionDeSeccion({
    seccion: seccion.id,
    guardado: formularioDeSeccion(seccion),
    version: seccion.actualizadoEn,
    otrasAnclas: datos.otrasAnclas,
  })
  const { formulario, sucio } = edicion
  const descripcion = DESCRIPCIONES_DE_SECCION[seccion.contenido.tipo]
  const contenido = { formulario, seccion, errores, cambios, reinicio }
  return (
    <form
      ref={raiz}
      noValidate
      onSubmit={(evento) => {
        evento.preventDefault()
        // Un formulario de un diálogo (por ejemplo, el de subir una imagen) no guarda la página.
        if (evento.target === evento.currentTarget) edicion.guardar()
      }}
    >
      <CabeceraDeEdicion
        volverA={{ ruta: RUTA_DE_LA_PAGINA_DE_INICIO, texto: 'Página de inicio' }}
        titulo={descripcion.nombre}
        bajada={descripcion.bajada}
      />
      {desactualizada && <AvisoDePaginaCambiada texto={errores.general ?? ERROR_DESACTUALIZADA} />}
      <Columnas datos={datos} puedeEditarElMenu={puedeEditarElMenu} {...contenido} />
      <BarraDeGuardado
        sucio={sucio}
        guardando={edicion.guardando}
        guardadoRecien={edicion.guardadoRecien}
        alDescartar={edicion.descartar}
      />
      <AvisoDeSalida sucio={sucio} />
    </form>
  )
}
