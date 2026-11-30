import { ListItemNode, ListNode } from '@lexical/list'
import { HeadingNode, QuoteNode } from '@lexical/rich-text'
import type { EditorThemeClasses, Klass, LexicalNode } from 'lexical'

import { NodoDeEnlace } from './nodo-de-enlace'
import { NodoDeImagen } from './nodo-de-imagen'

// Los nodos que registra el editor: exactamente lo que admite `revisarContenido` y dibuja el sitio.
// Párrafo, texto, salto de línea y tabulación son del núcleo de Lexical (la tabulación se vuelve
// espacio al normalizar).
export const NODOS_DEL_EDITOR: readonly Klass<LexicalNode>[] = [
  HeadingNode,
  QuoteNode,
  ListNode,
  ListItemNode,
  NodoDeEnlace,
  NodoDeImagen,
]

// Mismo espacio de nombres en todos los editores del panel: copiar y pegar entre publicaciones
// conserva los nodos; lo copiado de otro editor Lexical (por ejemplo, el /motor) entra como HTML.
export const ESPACIO_DE_NOMBRES = 'panel-jjmm-publicaciones'

// Clases de Tailwind del panel para lo que dibuja Lexical dentro del área editable.
export const TEMA_DEL_EDITOR: EditorThemeClasses = {
  paragraph: 'my-3 first:mt-0',
  heading: {
    h2: 'mt-6 mb-2 text-xl font-[650] leading-snug',
    h3: 'mt-5 mb-2 text-[1.0625rem] font-[650] leading-snug',
  },
  quote: 'my-3 rounded-md border bg-background px-4 py-2 text-muted-foreground',
  list: {
    ul: 'my-3 list-disc pl-6',
    ol: 'my-3 list-decimal pl-6',
    listitem: 'my-1',
  },
  link: 'text-primary underline underline-offset-2',
  text: {
    bold: 'font-bold',
    italic: 'italic',
  },
}
