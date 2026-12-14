'use client'

import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

import type { DatosDeEdicionDePublicacion } from '../../aplicacion/consultar-publicacion'
import { RUTA_DE_PUBLICACIONES } from '../../dominio/publicaciones'
import type { ImagenElegida } from '../../dominio/selector-de-imagen'
import { AvisoDeSalida } from '../comunes/aviso-de-salida'
import { BarraDeLaPublicacion } from './barra-de-la-publicacion'
import { type Cambios, cambiosDeLaPublicacion } from './cambios-de-la-publicacion'
import { SeccionParaEliminar } from './eliminar-publicacion'
import { LateralDeLaPublicacion } from './lateral-de-la-publicacion'
import { SeccionDeContenido } from './seccion-de-contenido'
import { SeoDeLaPublicacion } from './seo-de-la-publicacion'
import { TituloYDireccion } from './titulo-y-direccion'
import {
  type Edicion,
  ID_DEL_FORMULARIO,
  useEdicionDePublicacion,
} from './use-edicion-de-publicacion'
import { VistaPreviaDeLaPublicacion } from './vista-previa-de-la-publicacion'

interface Props {
  datos: DatosDeEdicionDePublicacion
  // Lo decide el servidor con el rol de la sesión; la acción de borrar lo vuelve a comprobar.
  puedeEliminar: boolean
}

function Cabecera({ nueva }: { nueva: boolean }) {
  return (
    <div className="mb-6 grid gap-1">
      <Link
        href={RUTA_DE_PUBLICACIONES}
        className="inline-flex w-fit items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-3.5" />
        Publicaciones
      </Link>
      <h1 className="sr-only">{nueva ? 'Nueva publicación' : 'Editar publicación'}</h1>
    </div>
  )
}

// Las imágenes que conoce la pantalla (las del contenido guardado y las que se insertan).
function useImagenesConocidas(iniciales: readonly ImagenElegida[]) {
  const [imagenes, setImagenes] = useState(() => new Map(iniciales.map((i) => [i.id, i])))
  const conocer = (imagen: ImagenElegida) =>
    setImagenes((actuales) => new Map(actuales).set(imagen.id, imagen))
  return { imagenes, conocer }
}

type Imagenes = ReturnType<typeof useImagenesConocidas>

interface PropsDeColumna extends Props {
  edicion: Edicion
  cambios: Cambios
  imagenes: Imagenes
}

function ColumnaPrincipal({ datos, puedeEliminar, edicion, cambios, imagenes }: PropsDeColumna) {
  const { formulario, errores, publicacion } = edicion
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <TituloYDireccion
        formulario={formulario}
        errores={errores}
        cambios={cambios}
        slugPublico={publicacion?.slugPublico ?? null}
      />
      <SeccionDeContenido
        editable={datos.contenidoEditable}
        inicial={datos.formulario.contenido}
        textoNoEditable={datos.textoDelContenido}
        imagenes={imagenes.imagenes}
        alConocerImagen={imagenes.conocer}
        error={errores.contenido}
        alCambiar={(contenido) => cambios.cambiar('contenido', contenido)}
      />
      <SeoDeLaPublicacion
        formulario={formulario}
        errores={errores}
        cambios={cambios}
        nombreDelSitio={datos.nombreDelSitio}
      />
      {puedeEliminar && publicacion && (
        <SeccionParaEliminar
          id={publicacion.id}
          titulo={formulario.titulo}
          estado={publicacion.estado}
        />
      )}
    </div>
  )
}

function Barra({ edicion }: { edicion: Edicion }) {
  return (
    <>
      <BarraDeLaPublicacion
        estado={edicion.publicacion?.estado ?? null}
        titulo={edicion.formulario.titulo}
        sucio={edicion.sucio}
        guardando={edicion.guardando}
        alGuardarBorrador={() => edicion.guardar('borrador')}
        alDespublicar={edicion.despublicar}
      />
      <AvisoDeSalida sucio={edicion.sucio} />
    </>
  )
}

// Edición (o creación) de una publicación en una sola página, como la maqueta: título, dirección y
// extracto; contenido; Google; y al costado estado y fecha, categoría y etiquetas e imagen. La
// barra del pie guarda el borrador, publica o despublica; salir con cambios pide confirmación.
export function EdicionDePublicacion(props: Props) {
  const edicion = useEdicionDePublicacion(props.datos)
  const cambios = cambiosDeLaPublicacion(edicion)
  const imagenes = useImagenesConocidas(props.datos.imagenesDelContenido)
  const [vistaPrevia, setVistaPrevia] = useState(false)
  const { formulario, errores, publicacion } = edicion
  return (
    <form
      id={ID_DEL_FORMULARIO}
      noValidate
      onSubmit={(evento) => {
        evento.preventDefault()
        // El envío de un diálogo (subir una imagen, agregar un enlace) sube desde su portal.
        if (evento.target === evento.currentTarget) edicion.guardar('publicar')
      }}
    >
      <Cabecera nueva={publicacion === null} />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 amplio:grid-cols-[minmax(0,1fr)_20rem]">
        <ColumnaPrincipal {...props} edicion={edicion} cambios={cambios} imagenes={imagenes} />
        <LateralDeLaPublicacion
          datos={props.datos}
          estado={publicacion?.estado ?? 'borrador'}
          formulario={formulario}
          errores={errores}
          cambios={cambios}
          alVerVistaPrevia={() => setVistaPrevia(true)}
        />
      </div>
      <Barra edicion={edicion} />
      <VistaPreviaDeLaPublicacion
        abierta={vistaPrevia}
        alCerrar={() => setVistaPrevia(false)}
        formulario={formulario}
        categorias={props.datos.categorias}
        etiquetas={props.datos.etiquetas}
        imagenes={imagenes.imagenes}
        tituloDelBlog={props.datos.tituloDelBlog}
      />
    </form>
  )
}
