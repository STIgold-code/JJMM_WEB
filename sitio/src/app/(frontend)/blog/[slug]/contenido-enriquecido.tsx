import type { SerializedLinkNode } from '@payloadcms/richtext-lexical'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { type JSXConvertersFunction, RichText } from '@payloadcms/richtext-lexical/react'

import { EnlaceDelContenido } from '@/modulos/blog/componentes/enlace-del-contenido'
import { rutaDeDocumentoInterno } from '@/modulos/blog/dominio/rutas-del-blog'

// Vive en la ruta y no en `modulos/blog/componentes/` porque depende de @payloadcms/*, que
// la capa de componentes no puede importar. Dibuja en el servidor, sin JavaScript de cliente.

// Enlaces internos del editor: documentos del blog por su slug. Lo demás no tiene página.
function rutaDeEnlaceInterno(linkNode: SerializedLinkNode): string {
  const documento = linkNode.fields.doc
  if (!documento || typeof documento.value !== 'object') return '#'
  const { slug } = documento.value
  const ruta = rutaDeDocumentoInterno(documento.relationTo, typeof slug === 'string' ? slug : null)
  return ruta ?? '#'
}

const hrefDelEnlace = (nodo: SerializedLinkNode): string =>
  nodo.fields.linkType === 'internal' ? rutaDeEnlaceInterno(nodo) : (nodo.fields.url ?? '')

// Como `LinkJSXConverter` de Payload (mismo `href`, `target` y `rel`), más el aviso oculto de
// pestaña nueva de `EnlaceDelContenido`.
const CONVERSORES: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  link: ({ node, nodesToJSX }) => (
    <EnlaceDelContenido href={hrefDelEnlace(node)} nuevaPestana={node.fields.newTab === true}>
      {nodesToJSX({ nodes: node.children })}
    </EnlaceDelContenido>
  ),
  autolink: ({ node, nodesToJSX }) => (
    <EnlaceDelContenido href={node.fields.url ?? ''} nuevaPestana={node.fields.newTab === true}>
      {nodesToJSX({ nodes: node.children })}
    </EnlaceDelContenido>
  ),
})

interface PropsContenidoEnriquecido {
  contenido: SerializedEditorState
}

export function ContenidoEnriquecido({ contenido }: PropsContenidoEnriquecido) {
  return <RichText data={contenido} converters={CONVERSORES} disableContainer />
}
