import { normalizarParrafos, type Parrafo } from './texto-enriquecido'

// Lo que el editor de la presentación (un `contenteditable`) necesita de cada nodo del DOM. Así la
// lectura se prueba sin navegador, con objetos simples.
export interface NodoDelEditor {
  nodeType: number
  nodeName: string
  textContent: string | null
  childNodes: ArrayLike<NodoDelEditor>
  style?: { fontWeight?: string }
}

const NODO_DE_TEXTO = 3
const NODO_ELEMENTO = 1
const NEGRITAS = new Set(['B', 'STRONG'])
const BLOQUES = new Set(['P', 'DIV', 'LI', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'BLOCKQUOTE'])

const PESOS_NEGRITA = new Set(['bold', 'bolder'])

// Un peso escrito en el estilo manda sobre lo heredado (`font-weight: normal` dentro de una
// negrita la deshace, como se ve en pantalla); sin estilo, `<b>`/`<strong>` es negrita y cualquier
// otro elemento hereda.
function negritaDe(nodo: NodoDelEditor, heredada: boolean): boolean {
  const peso = nodo.style?.fontWeight ?? ''
  if (peso !== '') return PESOS_NEGRITA.has(peso) || Number(peso) >= 600
  return NEGRITAS.has(nodo.nodeName) || heredada
}

// Recorre el contenido y arma los párrafos: cada bloque (o salto de línea) empieza uno nuevo; el
// texto dentro de una negrita queda resaltado. Lo demás (estilos, enlaces pegados) se descarta:
// solo existen párrafos y negritas.
function recorrer(nodo: NodoDelEditor, resaltado: boolean, parrafos: Parrafo[]) {
  if (nodo.nodeType === NODO_DE_TEXTO) {
    parrafos.at(-1)?.push({ texto: nodo.textContent ?? '', resaltado })
    return
  }
  if (nodo.nodeType !== NODO_ELEMENTO) return
  if (nodo.nodeName === 'BR') {
    parrafos.push([])
    return
  }
  const bloque = BLOQUES.has(nodo.nodeName)
  if (bloque) parrafos.push([])
  const negrita = negritaDe(nodo, resaltado)
  Array.from(nodo.childNodes).forEach((hijo) => recorrer(hijo, negrita, parrafos))
  if (bloque) parrafos.push([])
}

// Los párrafos que muestra el editor, normalizados como se guardan. Un espacio duro (el que deja
// el navegador al escribir dos espacios) se guarda como espacio normal.
export function parrafosDelEditor(raiz: NodoDelEditor): Parrafo[] {
  const parrafos: Parrafo[] = [[]]
  Array.from(raiz.childNodes).forEach((hijo) => recorrer(hijo, false, parrafos))
  const sinEspaciosDuros = parrafos.map((parrafo) =>
    parrafo.map((s) => ({ ...s, texto: s.texto.replace(/ /g, ' ') })),
  )
  return normalizarParrafos(sinEspaciosDuros)
}

// Los cambios de formato del navegador (Ctrl+I, Ctrl+U, tachado, color, alineación, sangría…)
// se verían en el editor pero se perderían al guardar: solo se deja pasar la negrita.
export const esFormatoNoPermitido = (tipoDeEntrada: string): boolean =>
  tipoDeEntrada.startsWith('format') && tipoDeEntrada !== 'formatBold'

const ESCAPES: Readonly<Record<string, string>> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

const escapar = (texto: string): string => texto.replace(/[&<>"']/g, (c) => ESCAPES[c] ?? c)

// HTML inicial del editor: un `<p>` por párrafo y `<strong>` en lo resaltado. Todo texto se escapa:
// lo guardado nunca se interpreta como HTML.
export function htmlDeParrafos(parrafos: readonly Parrafo[]): string {
  return parrafos
    .map((parrafo) => {
      const partes = parrafo.map(({ texto, resaltado }) =>
        resaltado ? `<strong>${escapar(texto)}</strong>` : escapar(texto),
      )
      return `<p>${partes.join('')}</p>`
    })
    .join('')
}
