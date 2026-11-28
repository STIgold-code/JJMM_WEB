import {
  type FormularioDeTextos,
  type TextosDePaginaGuardados,
  vistaDeGoogle,
} from '../../dominio/textos-de-pagina'

interface Props {
  formulario: FormularioDeTextos
  guardados: TextosDePaginaGuardados
}

// Cómo se vería la página en los resultados de Google, con las reglas del sitio
// (`vistaDeGoogle`): un resultado de ejemplo, no una consulta real.
export function VistaDeGoogle({ formulario, guardados }: Props) {
  const vista = vistaDeGoogle(formulario, guardados)
  return (
    <figure className="grid gap-1 rounded-md border bg-white px-4 py-3 text-left">
      <figcaption className="sr-only">Vista previa del resultado en Google</figcaption>
      <span className="truncate text-xs text-[#4d5156]">
        {guardados.google.nombreDelSitio || 'Tu sitio'} › {vista.ruta.slice(1)}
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
