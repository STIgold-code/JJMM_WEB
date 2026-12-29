import type { AccionDelBlogVacio } from '@/modulos/blog/dominio/presentacion-del-listado'

import {
  type FormularioDeTextos,
  type TextosDePaginaGuardados,
  vistaDelBlog,
} from '../../dominio/textos-de-pagina'

interface Props {
  formulario: FormularioDeTextos
  guardados: TextosDePaginaGuardados
}

const BOTON =
  'inline-flex min-h-9 items-center rounded-full border-2 px-4 font-marca text-[0.8125rem] font-semibold tracking-[0.05em] uppercase'
const COLOR_DEL_BOTON: Readonly<Record<AccionDelBlogVacio['clave'], string>> = {
  whatsapp: 'border-transparent bg-[#feee00] text-[#0f3354]',
}

// El estado vacío del sitio: el texto del panel y sus botones (sin enlace: es una vista previa).
function EstadoVacio({ texto, acciones }: { texto: string; acciones: AccionDelBlogVacio[] }) {
  return (
    <div className="grid justify-items-center gap-3 rounded-[0.9rem] border border-[#dbe3ec] bg-[#f4f6f9] px-4 py-6 text-center">
      <p className="text-[0.95rem]">{texto || 'Escribe el texto cuando no hay publicaciones.'}</p>
      {acciones.length > 0 && (
        <p className="flex flex-wrap justify-center gap-2">
          {acciones.map(({ clave, texto: textoDelBoton }) => (
            <span key={clave} className={`${BOTON} ${COLOR_DEL_BOTON[clave]}`}>
              {textoDelBoton}
            </span>
          ))}
        </p>
      )}
    </div>
  )
}

// Cómo se ve /blog con estos textos (versión del panel: el sitio depende de su CSS), con las reglas
// del sitio (`vistaDelBlog`): la introducción sobre la lista y el estado vacío con sus botones.
export function VistaDeLaPaginaDelBlog({ formulario, guardados }: Props) {
  const vista = vistaDelBlog(formulario, guardados)
  return (
    <section aria-labelledby="titulo-vista-blog" className="grid gap-3 border-t pt-5">
      <h3 id="titulo-vista-blog" className="font-[650]">
        Cómo se ve /blog sin publicaciones
      </h3>
      <figure className="grid gap-4 rounded-md border bg-white px-4 py-4 text-left text-[#1f2d3d]">
        <figcaption className="sr-only">Vista previa de /blog sin publicaciones</figcaption>
        <div className="grid gap-1">
          <span className="font-marca text-2xl leading-tight text-[#0f3354]">
            {formulario.titulo?.trim() || 'Sin título'}
          </span>
          {vista.introduccion ? (
            <p className="text-sm whitespace-pre-line text-[#4b5b6d]">{vista.introduccion}</p>
          ) : (
            <p className="text-xs text-muted-foreground italic">Sin introducción.</p>
          )}
        </div>
        <EstadoVacio texto={vista.textoVacio} acciones={vista.acciones} />
      </figure>
      {vista.acciones.length === 0 && (
        <p className="text-xs text-muted-foreground">
          El botón de WhatsApp aparece cuando «Datos del estudio» tiene un celular de WhatsApp.
        </p>
      )}
    </section>
  )
}
