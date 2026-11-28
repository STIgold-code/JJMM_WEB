'use client'

import { ERROR_ESTUDIO_CAMBIADO } from '../../dominio/datos-del-estudio'
import { type EstudioGuardado, formularioDelEstudio } from '../../dominio/formulario-del-estudio'
import { AvisoDeSalida } from '../comunes/aviso-de-salida'
import { BarraDeGuardado } from '../comunes/barra-de-guardado'
import { CabeceraDePantalla } from '../comunes/cabecera-de-pantalla'
import { AvisoDePaginaCambiada } from '../pagina-de-inicio/aviso-de-pagina-cambiada'
import { ContactoDelEstudio } from './contacto-del-estudio'
import { MarcaDelEstudio } from './marca-del-estudio'
import { RedesDelEstudio } from './redes-del-estudio'
import { SeoDelEstudio } from './seo-del-estudio'
import { useEdicionDelEstudio } from './use-edicion-del-estudio'
import { VistaPreviaDelEstudio } from './vista-previa-del-estudio'

interface Props {
  guardado: EstudioGuardado
  // `updatedAt` de la global que se cargó (`null`: nunca se guardó).
  actualizadoEn: string | null
}

// «Datos del estudio» en una sola página (maqueta aprobada): marca, contacto, redes y lo que muestra
// Google, con la vista previa al costado, la barra de guardado al pie y aviso al salir con cambios.
// Solo del administrador: la página y la acción lo comprueban en el servidor.
export function PantallaDeDatosDelEstudio({ guardado, actualizadoEn }: Props) {
  const { raiz, edicion, cambios, errores, desactualizada } = useEdicionDelEstudio(
    formularioDelEstudio(guardado),
    actualizadoEn,
  )
  const props = { formulario: edicion.formulario, errores, cambios }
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
      <CabeceraDePantalla
        titulo="Datos del estudio"
        bajada="Lo que usa todo el sitio: marca, celulares, correo, redes y lo que muestra Google cuando una página no tiene lo suyo."
      />
      {desactualizada && <AvisoDePaginaCambiada texto={ERROR_ESTUDIO_CAMBIADO} />}
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 amplio:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
          <MarcaDelEstudio {...props} />
          <ContactoDelEstudio {...props} />
          <RedesDelEstudio {...props} />
          <SeoDelEstudio {...props} />
        </div>
        <VistaPreviaDelEstudio formulario={edicion.formulario} />
      </div>
      <BarraDeGuardado
        sucio={edicion.sucio}
        guardando={edicion.guardando}
        guardadoRecien={edicion.guardadoRecien}
        alDescartar={edicion.descartar}
      />
      <AvisoDeSalida sucio={edicion.sucio} />
    </form>
  )
}
