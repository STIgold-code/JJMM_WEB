import {
  DecoratorBlockNode,
  type SerializedDecoratorBlockNode,
} from '@lexical/react/LexicalDecoratorBlockNode'
import { $applyNodeReplacement, type LexicalNode, type NodeKey, type Spread } from 'lexical'
import type { JSX } from 'react'

import { ImagenDelContenido } from './imagen-del-contenido'
import { nuevoIdDeNodo } from './nodo-de-enlace'

// Imagen del contenido con la forma exacta del nodo `upload` de Payload (versión 3): la imagen de
// `medios` se guarda por su id (`value`), con un `id` de nodo y `fields` vacío. Así la valida
// Payload, la dibuja el sitio (`UploadJSXConverter`, que la recibe poblada) y la encuentra el
// inventario de «Imágenes» (`idsEnTextoEnriquecido`). Al pegar no se importa ninguna imagen.
export type ImagenSerializada = Spread<
  {
    type: 'upload'
    version: 3
    id: string
    fields: Record<string, never>
    relationTo: 'medios'
    value: number
  },
  SerializedDecoratorBlockNode
>

export class NodoDeImagen extends DecoratorBlockNode {
  __medio: number
  __id: string

  static override getType(): string {
    return 'upload'
  }

  static override clone(nodo: NodoDeImagen): NodoDeImagen {
    return new NodoDeImagen(nodo.__medio, nodo.__id, nodo.__key)
  }

  constructor(medio: number, id: string = nuevoIdDeNodo(), key?: NodeKey) {
    super('', key)
    this.__medio = medio
    this.__id = id
  }

  static override importJSON(serializado: ImagenSerializada): NodoDeImagen {
    return $crearImagen(serializado.value, serializado.id).updateFromJSON(serializado)
  }

  override exportJSON(): ImagenSerializada {
    const { __medio, __id } = this.getLatest()
    return {
      ...super.exportJSON(),
      format: '',
      type: 'upload',
      version: 3,
      id: __id,
      fields: {},
      relationTo: 'medios',
      value: __medio,
    }
  }

  getMedio(): number {
    return this.getLatest().__medio
  }

  override decorate(): JSX.Element {
    return <ImagenDelContenido medio={this.__medio} clave={this.__key} />
  }
}

export function $crearImagen(medio: number, id?: string): NodoDeImagen {
  return $applyNodeReplacement(new NodoDeImagen(medio, id))
}

export function $esImagen(nodo: LexicalNode | null | undefined): nodo is NodoDeImagen {
  return nodo instanceof NodoDeImagen
}
