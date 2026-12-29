import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { migasDelListado } from '../dominio/migas-del-blog'
import type { Paginacion } from '../dominio/paginacion'
import { accionesDelBlogVacio, type ContextoDeListado } from '../dominio/presentacion-del-listado'
import type { ResumenDePublicacion } from '../dominio/publicacion'
import { ListadoDelBlog } from './listado-del-blog'

const PUBLICACION: ResumenDePublicacion = {
  titulo: '¿Qué es el IGV?',
  slug: 'que-es-el-igv',
  extracto: 'Te explicamos el IGV.',
  imagen: { url: '/api/medios/file/igv.webp', alt: 'Calculadora', ancho: 1200, alto: 630 },
  categoria: { nombre: 'Tributación', slug: 'tributacion' },
  etiquetas: [
    { nombre: 'SUNAT', slug: 'sunat', color: 'rojo' },
    { nombre: 'Mypes', slug: 'mypes', color: 'amarillo' },
  ],
  fechaDePublicacion: '2026-11-27T15:00:00.000Z',
}

const UNA_PAGINA: Paginacion = { pagina: 1, totalDePaginas: 1, anterior: null, siguiente: null }
const WHATSAPP = 'https://wa.me/51951965242?text=Hola'
const TODAS: ContextoDeListado = { tipo: 'todas' }
const TRIBUTACION: ContextoDeListado = { tipo: 'categoria', slug: 'tributacion' }

interface Opciones {
  paginacion?: Paginacion
  contexto?: ContextoDeListado
  whatsapp?: string | null
}

const dibujar = (publicaciones: ResumenDePublicacion[], opciones: Opciones = {}) => {
  const { paginacion = UNA_PAGINA, contexto = TODAS, whatsapp = WHATSAPP } = opciones
  const enTaxonomia = contexto.tipo !== 'todas'
  return renderToStaticMarkup(
    <ListadoDelBlog
      titulo={enTaxonomia ? 'Tributación' : 'Blog'}
      migas={enTaxonomia ? migasDelListado('Blog', 'Tributación') : undefined}
      introduccion={enTaxonomia ? null : 'Novedades tributarias.\nCada semana.'}
      vacio={{ texto: 'Aún no hay publicaciones.', acciones: accionesDelBlogVacio(whatsapp) }}
      listado={{ publicaciones, total: publicaciones.length, paginacion }}
      contexto={contexto}
      rutaBase="/blog/categoria/tributacion"
    />,
  )
}

// Recorre las aperturas y cierres de <a>: dos abiertos a la vez son enlaces anidados.
function hayEnlacesAnidados(html: string): boolean {
  let abiertos = 0
  for (const [etiqueta] of html.matchAll(/<\/?a[\s>]/g)) {
    abiertos += etiqueta.startsWith('</') ? -1 : 1
    if (abiertos > 1) return true
  }
  return false
}

describe('ListadoDelBlog', () => {
  it('en /blog muestra el título como h1 con la introducción y sin migas ni rótulo', () => {
    const html = dibujar([PUBLICACION])

    expect(html).toContain('<h1 id="titulo-del-listado">Blog</h1>')
    expect(html).toContain('>Novedades tributarias.\nCada semana.</p>')
    expect(html).not.toContain('<nav')
    expect(html).not.toContain('1 publicación')
  })

  it('en una categoría pone «Blog › Nombre» sobre el h1 y cuántas publicaciones hay', () => {
    const html = dibujar([PUBLICACION], { contexto: TRIBUTACION })

    expect(html).toMatch(
      /<nav class="[^"]*" aria-label="Ruta de navegación"><ol><li><a href="\/blog">Blog<\/a><\/li><li><span aria-current="page">Tributación<\/span><\/li><\/ol><\/nav><h1 id="titulo-del-listado">Tributación<\/h1><p class="[^"]*">1 publicación<\/p>/,
    )
    expect(html).not.toContain('>Categoría</p>')
  })

  it('cada tarjeta enlaza al detalle, a su categoría y a sus etiquetas, con la fecha en es-PE', () => {
    const html = dibujar([PUBLICACION])

    expect(html).toMatch(/<h2 class="[^"]*"><a class="[^"]*" href="\/blog\/que-es-el-igv">¿Qué/)
    expect(html).toContain('<a href="/blog/categoria/tributacion">Tributación</a>')
    expect(html).toMatch(
      /<a class="[^"]*etiqueta[^"]* [^"]*rojo[^"]*" href="\/blog\/etiqueta\/sunat">/,
    )
    expect(html).toMatch(/class="[^"]*amarillo[^"]*" href="\/blog\/etiqueta\/mypes"/)
    expect(html).toContain('<time dateTime="2026-11-27">27 de noviembre de 2026</time>')
    expect(html).toContain('alt="Calculadora"')
  })

  it('la tarjeta tiene un solo enlace a la publicación, sin enlaces anidados', () => {
    const html = dibujar([PUBLICACION])

    expect(html.match(/href="\/blog\/que-es-el-igv"/g)).toHaveLength(1)
    expect(hayEnlacesAnidados(html)).toBe(false)
  })

  it('en una categoría la tarjeta no repite la categoría', () => {
    const html = dibujar([PUBLICACION], { contexto: TRIBUTACION })

    expect(html).not.toContain('<a href="/blog/categoria/tributacion">Tributación</a>')
    expect(html).toContain('href="/blog/etiqueta/sunat"')
  })

  it('en una etiqueta la tarjeta no repite esa etiqueta y deja las demás', () => {
    const html = dibujar([PUBLICACION], { contexto: { tipo: 'etiqueta', slug: 'sunat' } })

    expect(html).not.toContain('href="/blog/etiqueta/sunat"')
    expect(html).toContain('href="/blog/etiqueta/mypes"')
  })

  it('una publicación sin imagen lleva la marca decorativa en su lugar', () => {
    const html = dibujar([{ ...PUBLICACION, imagen: null }])

    expect(html).toMatch(/<img alt=""[^>]*src="\/panel\/marca-jjmm.png"/)
  })

  it('las tarjetas entran con la aparición al hacer scroll', () => {
    expect(dibujar([PUBLICACION])).toMatch(/<li class="revelar">/)
  })

  it('sin publicaciones muestra el texto del panel y WhatsApp, sin la guía ni tarjetas', () => {
    const html = dibujar([])

    expect(html).toContain('Aún no hay publicaciones.')
    expect(html).toContain(`class="boton boton-contacto" href="${WHATSAPP}"`)
    expect(html).toContain('Escríbenos por WhatsApp</a>')
    expect(html).not.toContain('guía de clientes')
    expect(html).not.toContain('href="/guia"')
    expect(html).not.toContain('<article')
  })

  it('sin número de WhatsApp el estado vacío solo muestra el texto', () => {
    const html = dibujar([], { whatsapp: null })

    expect(html).not.toContain('wa.me')
    expect(html).toContain('Aún no hay publicaciones.')
    expect(html).not.toContain('<ul')
  })

  it('con una sola página no dibuja la paginación', () => {
    expect(dibujar([PUBLICACION])).not.toContain('aria-label="Paginación"')
  })

  it('enlaza la página anterior sin parámetro si es la primera, y la siguiente con ?pagina=', () => {
    const paginacion = { pagina: 2, totalDePaginas: 3, anterior: 1, siguiente: 3 }
    const html = dibujar([PUBLICACION], { paginacion })

    expect(html).toContain('aria-label="Paginación"')
    expect(html).toContain('rel="prev" href="/blog/categoria/tributacion">Anterior</a>')
    expect(html).toContain('rel="next" href="/blog/categoria/tributacion?pagina=3">Siguiente</a>')
    expect(html).toContain('<p>Página 2 de 3</p>')
  })
})
