// Copia al portapapeles y avisa a `AvisoDeCopia` («Código 50202306 copiado»). Solo corre en el
// navegador, desde los botones «Copiar».

export const EVENTO_DE_COPIA = 'codigo-de-producto:copiado'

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

export async function copiarCodigo(codigo: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(codigo)
  } catch {
    copiarConCampoAuxiliar(codigo)
  }
  window.dispatchEvent(new CustomEvent<string>(EVENTO_DE_COPIA, { detail: codigo }))
}
