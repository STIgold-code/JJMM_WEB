'use client'

import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { $getNodeByKey, type NodeKey } from 'lexical'
import { X } from 'lucide-react'
import Image from 'next/image'
import { createContext, useContext } from 'react'

import type { ImagenElegida } from '../../../dominio/selector-de-imagen'
import { Button } from '../../ui/button'

// Las imágenes que conoce el editor (las del contenido guardado y las que se insertan), por id.
export const ContextoDeImagenes = createContext<ReadonlyMap<number, ImagenElegida>>(new Map())

// Una imagen dentro del contenido: la imagen y «Quitar imagen» (con el teclado también se borra
// con Retroceso). Pasa por `next/image` desde `/api/medios/file/`.
export function ImagenDelContenido({ medio, clave }: { medio: number; clave: NodeKey }) {
  const [editor] = useLexicalComposerContext()
  const imagen = useContext(ContextoDeImagenes).get(medio)
  const quitar = () => editor.update(() => $getNodeByKey(clave)?.remove())
  return (
    <figure className="relative my-3 grid w-fit max-w-full gap-1">
      {imagen ? (
        <Image
          src={imagen.url}
          alt={imagen.alt}
          width={imagen.ancho ?? 800}
          height={imagen.alto ?? 450}
          sizes="(max-width: 900px) 100vw, 40rem"
          className="h-auto max-h-64 w-auto max-w-full rounded-md object-contain"
        />
      ) : (
        <span className="rounded-md border border-dashed px-4 py-6 text-sm text-muted-foreground">
          Imagen {medio} (no se encontró en Imágenes)
        </span>
      )}
      {editor.isEditable() && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={quitar}
          className="absolute top-2 right-2 bg-card"
          aria-label={`Quitar la imagen ${imagen?.alt ?? medio} del contenido`}
        >
          <X aria-hidden="true" />
          Quitar
        </Button>
      )}
    </figure>
  )
}
