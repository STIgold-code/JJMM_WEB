import { Mail, MessageCircle } from 'lucide-react'

import { nombreDeLaRed } from '../../dominio/datos-del-estudio'
import type { FormularioDelEstudio } from '../../dominio/formulario-del-estudio'
import { LogoDeVistaPrevia } from '../comunes/logo-de-vista-previa'
import { MarcoDeVistaPrevia } from '../comunes/marco-de-vista-previa'
import { MiniaturaDeImagen } from '../comunes/miniatura-de-imagen'

const NOTA = 'text-[0.75rem] font-semibold text-[#4b5b6d]'

// Barra superior y marca de la cabecera del sitio. Las redes van con su nombre: los íconos de
// marca del sitio salen de su sprite, que el panel no carga.
function Cabecera({ formulario }: { formulario: FormularioDelEstudio }) {
  const { redes, celularWhatsApp, correo, logo, sello, nombreComercial } = formulario
  return (
    <div className="overflow-hidden rounded-md border border-[#dbe3ec]">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 bg-[#0f3354] px-3 py-[0.4rem] text-[0.6875rem] text-white">
        <span className="flex flex-wrap gap-1">
          {redes.map((red) => (
            <span key={red.clave} className="rounded-full bg-white/15 px-[0.45rem] py-[0.1rem]">
              {nombreDeLaRed(red.red)}
            </span>
          ))}
        </span>
        <span className="inline-flex items-center gap-1">
          <MessageCircle aria-hidden="true" className="size-3" />
          {celularWhatsApp.trim()}
        </span>
        <span className="inline-flex min-w-0 items-center gap-1 [overflow-wrap:anywhere]">
          <Mail aria-hidden="true" className="size-3 shrink-0" />
          {correo.trim()}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3 bg-white px-3 py-3">
        {logo ? (
          <LogoDeVistaPrevia imagen={logo} className="h-10 w-36" sizes="144px" />
        ) : (
          <strong className="font-marca text-base text-[#0f3354]">{nombreComercial.trim()}</strong>
        )}
        <LogoDeVistaPrevia imagen={sello} className="h-9 w-24" sizes="96px" />
      </div>
    </div>
  )
}

function ResultadoDeGoogle({ formulario }: { formulario: FormularioDelEstudio }) {
  return (
    <div className="grid gap-[0.15rem] rounded-md border border-[#dbe3ec] px-3 py-3 [overflow-wrap:anywhere]">
      <span className="text-[0.75rem] text-[#4b5b6d]">{formulario.nombreComercial.trim()}</span>
      <span className="text-[0.95rem] leading-snug text-[#1a0dab]">
        {formulario.seoTitulo.trim()}
      </span>
      <span className="text-[0.8125rem] text-[#4d5156]">{formulario.seoDescripcion.trim()}</span>
    </div>
  )
}

// Vista previa de lo que cambia en todo el sitio, con lo que se está escribiendo. Es una versión del
// panel: la del sitio depende de su CSS y su sprite de íconos.
export function VistaPreviaDelEstudio({ formulario }: { formulario: FormularioDelEstudio }) {
  const texto = formulario.textoDelBotonFlotante.trim() || 'Escríbenos'
  return (
    <MarcoDeVistaPrevia titulo="Vista previa: así se ven en el sitio">
      <div className="grid gap-4">
        <Cabecera formulario={formulario} />
        <p className={NOTA}>Botón flotante, abajo a la derecha:</p>
        <span className="inline-flex items-center gap-[0.4rem] justify-self-end rounded-full bg-[#25d366] px-4 py-2 text-[0.8125rem] font-bold text-[#0b2e17] shadow-md">
          <MessageCircle aria-hidden="true" className="size-4" />
          {texto}
        </span>
        <p className={NOTA}>Resultado en Google de una página sin título propio:</p>
        <ResultadoDeGoogle formulario={formulario} />
        {formulario.seoImagen && (
          <>
            <p className={NOTA}>Al compartir un enlace:</p>
            <MiniaturaDeImagen
              url={formulario.seoImagen.url}
              alt=""
              sizes="(min-width: 1180px) 30rem, 100vw"
              className="aspect-[1.91/1] rounded-md"
            />
          </>
        )}
      </div>
    </MarcoDeVistaPrevia>
  )
}
