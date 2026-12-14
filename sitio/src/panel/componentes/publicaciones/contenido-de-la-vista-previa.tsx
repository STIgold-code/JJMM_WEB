import Image from 'next/image'
import type { ReactNode } from 'react'

import { AVISO_DE_PESTANA_NUEVA } from '@/modulos/blog/dominio/enlaces-del-contenido'

import { esObjeto } from '../../dominio/formularios'
import type { ImagenElegida } from '../../dominio/selector-de-imagen'

// Vista previa del contenido (versión del panel: el artículo del sitio depende de su CSS). Dibuja
// solo los nodos que admite el editor, como los dibuja el sitio: `<a>` con `target`, `rel` y el
// aviso oculto si abre otra pestaña, listas, citas, títulos e imágenes.
type Nodo = Record<string, unknown>

const hijos = (nodo: Nodo): Nodo[] =>
  Array.isArray(nodo.children) ? nodo.children.filter(esObjeto) : []

function Texto({ nodo }: { nodo: Nodo }) {
  const formato = typeof nodo.format === 'number' ? nodo.format : 0
  let texto: ReactNode = typeof nodo.text === 'string' ? nodo.text : ''
  if (formato & 1) texto = <strong>{texto}</strong>
  if (formato & 2) texto = <em>{texto}</em>
  return texto
}

function Enlace({ nodo }: { nodo: Nodo }) {
  const campos = esObjeto(nodo.fields) ? nodo.fields : {}
  const url = typeof campos.url === 'string' ? campos.url : '#'
  const nueva = campos.newTab === true
  return (
    <a
      href={url}
      target={nueva ? '_blank' : undefined}
      rel={nueva ? 'noopener noreferrer' : undefined}
      className="text-[#1d629c] underline"
    >
      <EnLinea nodos={hijos(nodo)} />
      {nueva && <span className="sr-only">{AVISO_DE_PESTANA_NUEVA}</span>}
    </a>
  )
}

function EnLinea({ nodos }: { nodos: Nodo[] }) {
  return nodos.map((nodo, i) => {
    if (nodo.type === 'linebreak') return <br key={i} />
    if (nodo.type === 'link') return <Enlace key={i} nodo={nodo} />
    return <Texto key={i} nodo={nodo} />
  })
}

function Lista({ nodo }: { nodo: Nodo }) {
  const elementos = hijos(nodo).map((li, i) => (
    <li key={i}>
      <EnLinea nodos={hijos(li)} />
    </li>
  ))
  if (nodo.listType === 'number') return <ol className="list-decimal pl-6">{elementos}</ol>
  return <ul className="list-disc pl-6">{elementos}</ul>
}

function BloqueDeTexto({ nodo }: { nodo: Nodo }) {
  const contenido = <EnLinea nodos={hijos(nodo)} />
  if (nodo.type === 'heading' && nodo.tag === 'h3')
    return <h3 className="font-marca text-lg text-[#154771]">{contenido}</h3>
  if (nodo.type === 'heading')
    return <h2 className="font-marca text-[1.4rem] text-[#154771]">{contenido}</h2>
  if (nodo.type === 'quote')
    return <blockquote className="rounded-md bg-[#eaf1f8] px-4 py-3">{contenido}</blockquote>
  return <p>{contenido}</p>
}

function Bloque({ nodo, imagenes }: { nodo: Nodo; imagenes: ReadonlyMap<number, ImagenElegida> }) {
  if (nodo.type === 'list') return <Lista nodo={nodo} />
  if (nodo.type !== 'upload') return <BloqueDeTexto nodo={nodo} />
  const imagen = typeof nodo.value === 'number' ? imagenes.get(nodo.value) : undefined
  if (!imagen) return null
  return (
    <Image
      src={imagen.url}
      alt={imagen.alt}
      width={imagen.ancho ?? 800}
      height={imagen.alto ?? 450}
      sizes="40rem"
      className="h-auto w-full rounded-lg"
    />
  )
}

export function ContenidoDeLaVistaPrevia({
  contenido,
  imagenes,
}: {
  contenido: unknown
  imagenes: ReadonlyMap<number, ImagenElegida>
}) {
  const raiz = esObjeto(contenido) && esObjeto(contenido.root) ? contenido.root : {}
  return (
    <div className="grid gap-[0.9rem] leading-[1.7]">
      {hijos(raiz).map((nodo, i) => (
        <Bloque key={i} nodo={nodo} imagenes={imagenes} />
      ))}
    </div>
  )
}
