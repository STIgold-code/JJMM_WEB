'use client'

import { LARGOS_DEL_ESTUDIO } from '../../dominio/datos-del-estudio'
import { AreaDeTexto } from '../comunes/area-de-texto'
import { Campo } from '../comunes/campo'
import { SelectorDeImagen } from '../comunes/selector-de-imagen'
import { TarjetaDelPanel } from '../inicio/tarjeta-del-panel'
import { enlazarTextoDelEstudio } from './marca-del-estudio'
import type { PropsDeSeccionDelEstudio } from './use-edicion-del-estudio'

const MAXIMO = LARGOS_DEL_ESTUDIO.seoDescripcion

// Cuántos caracteres quedan para la descripción (Google corta lo que pasa de 160).
function Contador({ largo }: { largo: number }) {
  return (
    <p
      id="estudio-seo-descripcion-contador"
      aria-live="polite"
      className={`justify-self-end text-xs ${largo > MAXIMO ? 'font-semibold text-error' : 'text-muted-foreground'}`}
    >
      {`${largo} de ${MAXIMO} caracteres`}
    </p>
  )
}

function Descripcion(props: PropsDeSeccionDelEstudio) {
  return (
    <div className="grid gap-1">
      <AreaDeTexto
        id="estudio-seo-descripcion"
        etiqueta="Descripción por defecto"
        rows={3}
        required
        maxLength={MAXIMO}
        {...enlazarTextoDelEstudio(props)('seoDescripcion')}
      />
      <Contador largo={props.formulario.seoDescripcion.trim().length} />
    </div>
  )
}

// «Google y redes sociales»: el título, la descripción y la imagen que se usan en toda página que
// no tenga los suyos.
export function SeoDelEstudio(props: PropsDeSeccionDelEstudio) {
  const { formulario, errores, cambios } = props
  const enlazar = enlazarTextoDelEstudio(props)
  return (
    <TarjetaDelPanel
      idDelTitulo="titulo-seo"
      titulo="Google y redes sociales"
      bajada="Se usan en toda página que no tenga su propio título y descripción."
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 px-5 py-5">
        <Campo
          id="estudio-seo-titulo"
          etiqueta="Título por defecto"
          required
          maxLength={LARGOS_DEL_ESTUDIO.seoTitulo}
          {...enlazar('seoTitulo')}
        />
        <Descripcion {...props} />
        <SelectorDeImagen
          id="estudio-seo-imagen"
          etiqueta="Imagen al compartir en redes"
          opcional
          valor={formulario.seoImagen}
          alCambiar={(imagen) => cambios.cambiarImagen('seoImagen', imagen)}
          ayuda="Opcional. La que aparece cuando alguien comparte un enlace del sitio por WhatsApp o Facebook."
          error={errores.seoImagen}
        />
      </div>
    </TarjetaDelPanel>
  )
}
