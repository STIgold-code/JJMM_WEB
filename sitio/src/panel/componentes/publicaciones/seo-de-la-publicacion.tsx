'use client'

import type { ErroresDePublicacion } from '../../dominio/envio-de-publicacion'
import {
  type FormularioDePublicacion,
  LARGO_DE_LA_DESCRIPCION_SEO,
  vistaDeGoogleDeLaPublicacion,
} from '../../dominio/formulario-de-publicacion'
import { AreaDeTexto } from '../comunes/area-de-texto'
import { Campo } from '../comunes/campo'
import type { Cambios } from './cambios-de-la-publicacion'

interface Props {
  formulario: FormularioDePublicacion
  errores: ErroresDePublicacion
  cambios: Cambios
  nombreDelSitio: string
}

// Cómo se vería en Google, con la regla del sitio: lo vacío se toma del título y del extracto.
function VistaDeGoogle({
  formulario,
  nombreDelSitio,
}: Pick<Props, 'formulario' | 'nombreDelSitio'>) {
  const vista = vistaDeGoogleDeLaPublicacion(formulario, nombreDelSitio)
  return (
    <figure className="grid gap-1 rounded-md border bg-white px-4 py-3 text-left">
      <figcaption className="sr-only">Vista previa del resultado en Google</figcaption>
      <span className="truncate text-xs text-[#4d5156]">
        {nombreDelSitio || 'Tu sitio'} › {vista.ruta.slice(1).replaceAll('/', ' › ')}
      </span>
      <span className="text-lg leading-snug text-[#1a0dab] [overflow-wrap:anywhere]">
        {vista.titulo}
      </span>
      <span className="line-clamp-2 text-sm text-[#4d5156]">
        {vista.descripcion || 'Sin descripción: Google elige un texto de la página.'}
      </span>
    </figure>
  )
}

// «Cómo aparece en Google»: los dos campos del grupo `seo` (opcionales) y la vista previa.
export function SeoDeLaPublicacion({ formulario, errores, cambios, nombreDelSitio }: Props) {
  return (
    <section
      aria-labelledby="titulo-seo"
      className="grid gap-4 rounded-lg border bg-card p-5 shadow-sm"
    >
      <div className="grid gap-0.5">
        <h2 id="titulo-seo" className="text-[1.0625rem] leading-[1.35] font-[650]">
          Cómo aparece en Google
        </h2>
        <p className="text-sm text-muted-foreground">
          Opcional. Si lo dejas vacío, se usan el título y el extracto.
        </p>
      </div>
      <Campo
        id="pub-seo-titulo"
        etiqueta="Título para Google"
        value={formulario.seoTitulo}
        onChange={(evento) => cambios.cambiar('seoTitulo', evento.target.value)}
        placeholder={formulario.titulo}
        error={errores.seoTitulo}
      />
      <AreaDeTexto
        id="pub-seo-descripcion"
        etiqueta="Descripción para Google"
        value={formulario.seoDescripcion}
        onChange={(evento) => cambios.cambiar('seoDescripcion', evento.target.value)}
        placeholder={formulario.extracto}
        maxLength={LARGO_DE_LA_DESCRIPCION_SEO}
        rows={2}
        ayuda={`${formulario.seoDescripcion.length} de ${LARGO_DE_LA_DESCRIPCION_SEO} caracteres.`}
        error={errores.seoDescripcion}
      />
      <VistaDeGoogle formulario={formulario} nombreDelSitio={nombreDelSitio} />
    </section>
  )
}
