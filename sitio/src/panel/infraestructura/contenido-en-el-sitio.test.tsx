import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { ContenidoEnriquecido } from '@/app/(frontend)/blog/[slug]/contenido-enriquecido'

import {
  contenidoDelEditor,
  crearEditorDePrueba,
  escribirConLaBarra,
} from '../componentes/publicaciones/editor/prueba/editor-sin-navegador'
import { revisarContenido } from '@/modulos/blog/dominio/contenido-de-publicacion'
import { idsEnTextoEnriquecido } from '@/compartido/dominio/usos-de-medios'

// Lo que escribe el editor del panel, dibujado por el componente público del artículo
// (`/blog/[slug]`), tal como lo lee el sitio: con las imágenes pobladas (`depth: 1`).
const MEDIO = {
  id: 7,
  url: '/api/medios/file/b.png',
  alt: 'Calendario de diciembre',
  filename: 'b.png',
  mimeType: 'image/png',
  width: 1200,
  height: 630,
}

function comoLoLeeElSitio(contenido: unknown): SerializedEditorState {
  const texto = JSON.stringify(contenido).replace('"value":7', `"value":${JSON.stringify(MEDIO)}`)
  return JSON.parse(texto)
}

function dibujarLoEscrito() {
  const editor = crearEditorDePrueba()
  escribirConLaBarra(editor)
  const contenido = contenidoDelEditor(editor)
  return {
    contenido,
    html: renderToStaticMarkup(<ContenidoEnriquecido contenido={comoLoLeeElSitio(contenido)} />),
  }
}

describe('el contenido del editor en el sitio público', () => {
  it('dibuja cada nodo de la barra', () => {
    const { html } = dibujarLoEscrito()
    expect(html).toContain('<strong>SUNAT</strong>')
    expect(html).toMatch(/<em>[^<]+<\/em>/)
    expect(html).toContain('<h2>Antes del vencimiento</h2>')
    expect(html).toContain('<h3>Pasos</h3>')
    expect(html).toMatch(/<ul class="list-bullet"><li[^>]*>Comprobantes de compras<\/li><\/ul>/)
    expect(html).toMatch(/<ol class="list-number"><li[^>]*>Revisa y declara<\/li><\/ol>/)
    expect(html).toMatch(/<blockquote>Te /)
    expect(html).toMatch(
      /<img alt="Calendario de diciembre" height="630" src="\/api\/medios\/file\/b.png" width="1200"\/>/,
    )
  })

  it('los enlaces a otros sitios abren en otra pestaña con rel seguro y lo anuncian; los del sitio, no', () => {
    const { html } = dibujarLoEscrito()
    expect(html).toContain(
      '<a href="https://www.sunat.gob.pe/" target="_blank" rel="noopener noreferrer">Enlace<span class="oculto"> (se abre en una pestaña nueva)</span></a>',
    )
    expect(html).toContain('<a href="/guia">Enlace</a>')
    expect(html).toContain('<a href="mailto:contacto@jjmm.pe">Enlace</a>')
    expect(html).toContain('<a href="tel:951965242">Enlace</a>')
  })

  it('el inventario de Imágenes encuentra la imagen insertada', () => {
    const { contenido } = dibujarLoEscrito()
    expect(revisarContenido(contenido).soportado).toBe(true)
    expect(idsEnTextoEnriquecido(contenido)).toEqual([7])
  })
})
