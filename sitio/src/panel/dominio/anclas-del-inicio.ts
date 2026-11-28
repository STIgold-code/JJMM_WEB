import { validarDestino } from '@/compartido/dominio/destino-de-enlace'

// Anclas que de verdad existen en la página de inicio: el sitio pone `id={ancla}` en cada sección
// que la tiene. El menú del sitio solo enlaza a estas, así un enlace a una sección no se rompe.
export interface AnclaDelInicio {
  // Sin `#`, como se guarda en la sección.
  ancla: string
  titulo: string
}

export interface SeccionConAncla {
  ancla: string | null
  titulo: string | null
}

// En el orden de la página. Un ancla vacía o mal escrita no se dibuja en el sitio; si dos
// secciones repiten un ancla, el navegador va a la primera.
export function anclasDelInicio(secciones: readonly SeccionConAncla[]): AnclaDelInicio[] {
  const anclas: AnclaDelInicio[] = []
  for (const seccion of secciones) {
    const ancla = seccion.ancla?.trim() ?? ''
    if (validarDestino('seccion', `#${ancla}`) !== null) continue
    if (anclas.some((existente) => existente.ancla === ancla)) continue
    anclas.push({ ancla, titulo: seccion.titulo?.trim() || `#${ancla}` })
  }
  return anclas
}
