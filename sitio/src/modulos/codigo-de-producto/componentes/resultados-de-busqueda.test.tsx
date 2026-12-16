import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { crearBuscarCodigos } from '../aplicacion/buscar-codigos'
import { armarCatalogo } from '../dominio/catalogo'
import { catalogoDePrueba, NIVELES_DE_PRUEBA } from '../dominio/prueba/catalogo-de-prueba'
import { ResultadosDeBusqueda } from './resultados-de-busqueda'

const buscar = crearBuscarCodigos({ obtener: async () => catalogoDePrueba() })
const TERMINOS = new Map([
  ['gaseosa', 'refrescos'],
  ['cerveza', 'bebidas alcohólicas'],
])
const WHATSAPP = 'https://wa.me/51951965242?text=Hola'

async function dibujar(consulta: string, whatsapp: string | null = WHATSAPP) {
  const resultado = await buscar(consulta, 25, TERMINOS)
  return renderToStaticMarkup(<ResultadosDeBusqueda resultado={resultado} whatsapp={whatsapp} />)
}

describe('ResultadosDeBusqueda', () => {
  it('cada fila se abre sin JavaScript, resalta lo buscado y tiene «Copiar» con nombre', async () => {
    const html = await dibujar('mineral')

    expect(html).toContain('1 código · se muestran 1')
    expect(html).toMatch(/<details[^>]*><summary[^>]*>.*50202310/)
    expect(html).toContain('<mark>mineral</mark>')
    expect(html).toContain('Alimentos, bebidas y tabaco › Bebidas no alcohólicas')
    expect(html).toContain('aria-label="Copiar el código 50202310"')
    expect(html).toContain('aria-label="Copiar el código 50202300"')
    expect(html).toContain('href="/blog/herramientas/codigo-de-producto-sunat/502023"')
  })

  it('sin resultados explica qué probar, ofrece explorar y WhatsApp', async () => {
    const html = await dibujar('xilófono')

    expect(html).toContain('No encontramos «xilófono»')
    expect(html).toContain('El catálogo usa nombres genéricos, no marcas.')
    expect(html).toContain('Explorar por rubro')
    expect(html).toContain(`href="${WHATSAPP}"`)
  })

  it('sin celular configurado no ofrece WhatsApp', async () => {
    expect(await dibujar('xilófono', null)).not.toContain('WhatsApp')
  })

  it('avisa el término del catálogo cuando reemplaza y cuando sugiere', async () => {
    expect(await dibujar('gaseosa')).toContain(
      'El catálogo no usa la palabra «gaseosa». Te mostramos <strong>«refrescos»</strong>, que es como lo registra.',
    )
    const sugerencia = await dibujar('cerveza')
    expect(sugerencia).toContain(
      '¿Buscabas <a href="/blog/herramientas/codigo-de-producto-sunat?q=bebidas+alcoh%C3%B3licas">bebidas alcohólicas</a>?',
    )
    expect(sugerencia).toContain('Así registra el catálogo lo que solemos llamar «cerveza».')
  })

  it('«Mostrar 25 más» es un enlace con la cantidad y el ancla del primer resultado nuevo', async () => {
    const productos = Array.from({ length: 30 }, (_, posicion) => ({
      codigo: `502023${String(posicion + 20)}`,
      nombre: `Agua ${posicion}`,
    }))
    const enGrande = crearBuscarCodigos({
      obtener: async () => armarCatalogo(NIVELES_DE_PRUEBA, productos),
    })
    const resultado = await enGrande('agua', 25, new Map())
    const html = renderToStaticMarkup(
      <ResultadosDeBusqueda resultado={resultado} whatsapp={null} />,
    )

    expect(html).toContain(
      'href="/blog/herramientas/codigo-de-producto-sunat?q=agua&amp;cantidad=50#resultado-26"',
    )
    expect(html).toContain('Mostrar 5 más')
    expect(html).toContain('id="resultado-25"')
  })
})
