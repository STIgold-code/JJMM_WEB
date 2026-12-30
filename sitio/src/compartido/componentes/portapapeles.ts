// Copia al portapapeles y avisa a `AvisoDeCopia` con el texto que debe mostrar («Enlace
// copiado»). Solo corre en el navegador, desde los botones de copiar.

export const EVENTO_DE_COPIA = 'sitio:copiado'

// Sin la API del portapapeles (http o un navegador antiguo) se copia con un campo auxiliar.
function copiarConCampoAuxiliar(texto: string): void {
  const auxiliar = document.createElement('textarea')
  auxiliar.value = texto
  auxiliar.setAttribute('readonly', '')
  auxiliar.style.position = 'fixed'
  auxiliar.style.opacity = '0'
  document.body.append(auxiliar)
  auxiliar.select()
  document.execCommand('copy')
  auxiliar.remove()
}

export async function copiarConAviso(texto: string, aviso: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(texto)
  } catch {
    copiarConCampoAuxiliar(texto)
  }
  window.dispatchEvent(new CustomEvent<string>(EVENTO_DE_COPIA, { detail: aviso }))
}
