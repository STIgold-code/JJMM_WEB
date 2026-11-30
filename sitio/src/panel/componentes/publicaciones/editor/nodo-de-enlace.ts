import {
  $applyNodeReplacement,
  type DOMConversionMap,
  type DOMConversionOutput,
  type EditorConfig,
  ElementNode,
  type LexicalNode,
  type NodeKey,
  type SerializedElementNode,
  type Spread,
} from 'lexical'

import { abreEnPestanaNueva, tipoDeEnlace } from '@/modulos/blog/dominio/enlaces-del-contenido'

// Enlace del contenido con la forma exacta del nodo `link` de Payload (versión 3: `fields` con
// `linkType: 'custom'`, `url` y `newTab`, más un `id`), que es lo que valida Payload y lo que dibuja
// el sitio (`LinkJSXConverter`). Se define aquí para no cargar el editor de Payload en el panel.
export interface CamposDeEnlace {
  linkType: 'custom'
  url: string
  newTab: boolean
}

export type EnlaceSerializado = Spread<
  { type: 'link'; version: 3; fields: CamposDeEnlace; id: string },
  SerializedElementNode
>

// Id de nodo de Payload: 24 dígitos hexadecimales, como un ObjectId.
export function nuevoIdDeNodo(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(12))
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

// Los campos con la pestaña que corresponde al tipo de dirección (`null` si no se admite).
export function camposDeEnlace(url: string): CamposDeEnlace | null {
  const tipo = tipoDeEnlace(url)
  return tipo ? { linkType: 'custom', url, newTab: abreEnPestanaNueva(tipo) } : null
}

export class NodoDeEnlace extends ElementNode {
  __campos: CamposDeEnlace
  __id: string

  static override getType(): string {
    return 'link'
  }

  static override clone(nodo: NodoDeEnlace): NodoDeEnlace {
    return new NodoDeEnlace(nodo.__campos, nodo.__id, nodo.__key)
  }

  constructor(campos: CamposDeEnlace, id: string = nuevoIdDeNodo(), key?: NodeKey) {
    super(key)
    this.__campos = campos
    this.__id = id
  }

  static override importJSON(serializado: EnlaceSerializado): NodoDeEnlace {
    return $crearEnlace(serializado.fields, serializado.id).updateFromJSON(serializado)
  }

  // Al pegar, un `<a>` solo se conserva si su dirección se admite; si no, queda su texto.
  static override importDOM(): DOMConversionMap {
    return { a: () => ({ conversion: convertirAncla, priority: 1 }) }
  }

  override exportJSON(): EnlaceSerializado {
    return {
      ...super.exportJSON(),
      type: 'link',
      version: 3,
      fields: { ...this.getCampos() },
      id: this.getLatest().__id,
    }
  }

  override createDOM(configuracion: EditorConfig): HTMLElement {
    const ancla = document.createElement('a')
    ancla.className = configuracion.theme.link ?? ''
    ancla.href = this.__campos.url
    if (this.__campos.newTab) {
      ancla.target = '_blank'
      ancla.rel = 'noopener noreferrer'
    }
    return ancla
  }

  override updateDOM(anterior: NodoDeEnlace): boolean {
    return (
      anterior.__campos.url !== this.__campos.url ||
      anterior.__campos.newTab !== this.__campos.newTab
    )
  }

  getCampos(): CamposDeEnlace {
    return this.getLatest().__campos
  }

  setCampos(campos: CamposDeEnlace): this {
    const escribible = this.getWritable()
    escribible.__campos = campos
    return escribible
  }

  override isInline(): true {
    return true
  }

  override canBeEmpty(): false {
    return false
  }

  override canInsertTextBefore(): false {
    return false
  }

  override canInsertTextAfter(): false {
    return false
  }
}

function convertirAncla(elemento: HTMLElement): DOMConversionOutput {
  const campos = camposDeEnlace(elemento.getAttribute('href')?.trim() ?? '')
  return { node: campos && elemento.textContent ? $crearEnlace(campos) : null }
}

export function $crearEnlace(campos: CamposDeEnlace, id?: string): NodoDeEnlace {
  return $applyNodeReplacement(new NodoDeEnlace(campos, id))
}

export function $esEnlace(nodo: LexicalNode | null | undefined): nodo is NodoDeEnlace {
  return nodo instanceof NodoDeEnlace
}
