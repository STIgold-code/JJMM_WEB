// Nodos de Lexical con la forma exacta que guarda el editor del panel (Lexical 0.50 y los nodos
// de enlace e imagen de Payload). Solo para pruebas.
type Nodo = Record<string, unknown>

const ELEMENTO = { direction: 'ltr', format: '', indent: 0, version: 1 }

export const texto = (text: string, format = 0): Nodo => ({
  detail: 0,
  format,
  mode: 'normal',
  style: '',
  text,
  type: 'text',
  version: 1,
})

export const salto = (): Nodo => ({ type: 'linebreak', version: 1 })

export const parrafo = (...children: Nodo[]): Nodo => ({
  children,
  ...ELEMENTO,
  type: 'paragraph',
  textFormat: 0,
  textStyle: '',
})

export const titulo = (tag: 'h2' | 'h3', ...children: Nodo[]): Nodo => ({
  children,
  ...ELEMENTO,
  type: 'heading',
  tag,
})

export const cita = (...children: Nodo[]): Nodo => ({ children, ...ELEMENTO, type: 'quote' })

export const elemento = (value: number, ...children: Nodo[]): Nodo => ({
  children,
  ...ELEMENTO,
  type: 'listitem',
  checked: undefined,
  value,
})

export const lista = (tipo: 'bullet' | 'number', ...textos: string[]): Nodo => ({
  children: textos.map((t, i) => elemento(i + 1, texto(t))),
  ...ELEMENTO,
  type: 'list',
  listType: tipo,
  start: 1,
  tag: tipo === 'bullet' ? 'ul' : 'ol',
})

export const enlace = (url: string, newTab: boolean, ...children: Nodo[]): Nodo => ({
  children,
  ...ELEMENTO,
  type: 'link',
  version: 3,
  fields: { linkType: 'custom', newTab, url },
  id: '65f0c0ffee0000000000abcd',
})

export const imagen = (value: unknown): Nodo => ({
  format: '',
  type: 'upload',
  version: 3,
  id: '65f0c0ffee0000000000beef',
  fields: {},
  relationTo: 'medios',
  value,
})

export const raiz = (...children: Nodo[]) => ({
  root: { children, ...ELEMENTO, type: 'root' },
})

// Una publicación con todo lo que produce la barra del editor.
export const CONTENIDO_COMPLETO = raiz(
  parrafo(texto('Cada mes, '), texto('SUNAT', 1), texto(' fija '), texto('la fecha', 2)),
  titulo('h2', texto('Antes del vencimiento')),
  lista('bullet', 'Comprobantes de compras', 'Estados de cuenta'),
  titulo('h3', texto('Pasos')),
  lista('number', 'Revisa', 'Declara'),
  cita(texto('Te avisamos con tiempo.'), salto(), texto('Siempre.', 3)),
  parrafo(
    enlace('/guia', false, texto('Guía de clientes')),
    texto(' · '),
    enlace('https://www.sunat.gob.pe/', true, texto('SUNAT')),
    texto(' · '),
    enlace('mailto:contacto@jjmm.pe', false, texto('correo')),
    texto(' · '),
    enlace('tel:951965242', false, texto('celular')),
  ),
  imagen(7),
)
