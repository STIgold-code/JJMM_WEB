import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { migasDeLaPublicacion } from '../dominio/migas-del-blog'
import type { ResumenDePublicacion } from '../dominio/publicacion'
import { ArticuloDePublicacion } from './articulo-de-publicacion'
import { EnlaceDelContenido } from './enlace-del-contenido'
import { PublicacionesSimilares } from './publicaciones-similares'

const similar = (slug: string, imagen: ResumenDePublicacion['imagen'] = null) => ({
  titulo: `Título ${slug}`,
  slug,
  extracto: 'Extracto',
  imagen,
  categoria: null,
  etiquetas: [],
  fechaDePublicacion: '2026-11-20T15:00:00.000Z',
})

describe('ArticuloDePublicacion', () => {
  const html = renderToStaticMarkup(
    <ArticuloDePublicacion
      titulo="¿Qué es el IGV?"
      extracto="Te explicamos el IGV."
      imagen={{ url: '/api/medios/file/igv.webp', alt: 'Calculadora', ancho: 1200, alto: 630 }}
      migas={migasDeLaPublicacion('Blog', { nombre: 'Tributación', slug: 'tributacion' })}
      etiquetas={[{ nombre: 'SUNAT', slug: 'sunat', color: 'verde' }]}
      fechaDePublicacion="2026-11-27T15:00:00.000Z"
    >
      <p>Contenido del panel</p>
    </ArticuloDePublicacion>,
  )

  it('es un article con el título como h1, la fecha y las etiquetas', () => {
    expect(html).toMatch(/<article class="[^"]* contenedor">/)
    expect(html).toContain('<h1>¿Qué es el IGV?</h1>')
    expect(html).toContain('<time dateTime="2026-11-27">27 de noviembre de 2026</time>')
    expect(html).toContain('href="/blog/etiqueta/sunat"')
  })

  it('pone sobre el título las migas «Blog › Categoría», enlazadas y con nombre propio', () => {
    expect(html).toMatch(
      /<nav class="[^"]*" aria-label="Ruta de navegación"><ol><li><a href="\/blog">Blog<\/a><\/li><li><a href="\/blog\/categoria\/tributacion">Tributación<\/a><\/li><\/ol><\/nav><h1>/,
    )
    expect(html).not.toContain('aria-current')
  })

  it('carga la imagen principal de inmediato y dibuja el contenido recibido', () => {
    expect(html).toMatch(/<img alt="Calculadora"[^>]*fetchPriority="high"[^>]*loading="eager"/)
    expect(html).toContain('<p>Contenido del panel</p>')
  })
})

describe('PublicacionesSimilares', () => {
  it('lista cada similar con su enlace, como h3 bajo el h2 «Publicaciones similares»', () => {
    const html = renderToStaticMarkup(
      <PublicacionesSimilares publicaciones={[similar('a'), similar('b')]} />,
    )

    expect(html).toContain('<h2 id="titulo-similares">Publicaciones similares</h2>')
    expect(html).toContain('<h3><a href="/blog/a">Título a</a></h3>')
    expect(html).toContain('<h3><a href="/blog/b">Título b</a></h3>')
  })

  it('una similar sin imagen lleva la marca decorativa en su lugar', () => {
    const html = renderToStaticMarkup(<PublicacionesSimilares publicaciones={[similar('a')]} />)

    expect(html).toMatch(/<img alt=""[^>]*src="\/panel\/marca-jjmm.png"/)
  })

  it('sin similares no dibuja la sección', () => {
    expect(renderToStaticMarkup(<PublicacionesSimilares publicaciones={[]} />)).toBe('')
  })
})

describe('EnlaceDelContenido', () => {
  it('un enlace a otro sitio abre otra pestaña con rel seguro y lo anuncia con texto oculto', () => {
    const html = renderToStaticMarkup(
      <EnlaceDelContenido href="https://www.sunat.gob.pe/" nuevaPestana>
        SUNAT
      </EnlaceDelContenido>,
    )

    expect(html).toBe(
      '<a href="https://www.sunat.gob.pe/" target="_blank" rel="noopener noreferrer">SUNAT<span class="oculto"> (se abre en una pestaña nueva)</span></a>',
    )
  })

  it('un enlace del sitio se abre en la misma pestaña y no anuncia nada', () => {
    const html = renderToStaticMarkup(
      <EnlaceDelContenido href="/guia" nuevaPestana={false}>
        Guía
      </EnlaceDelContenido>,
    )

    expect(html).toBe('<a href="/guia">Guía</a>')
  })
})
