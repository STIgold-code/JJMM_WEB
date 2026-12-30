import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { PaginaDelBuscador } from './pagina-del-buscador'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn() }),
  usePathname: () => '/blog/herramientas/codigo-de-producto-sunat',
  useSearchParams: () => new URLSearchParams(),
}))

const URL_DE_LA_VISTA = 'https://jjmm.com.pe/blog/herramientas/codigo-de-producto-sunat?q=gaseosa'

const html = renderToStaticMarkup(
  <PaginaDelBuscador
    migas={[]}
    consulta="gaseosa"
    estado="3 resultados"
    whatsapp={null}
    descripcion={{ fuente: 'Catálogo UNSPSC versión 14.', ejemplo: [] }}
    paraCompartir={{ titulo: 'Código de producto SUNAT: gaseosa', url: URL_DE_LA_VISTA }}
  >
    <p>Resultados</p>
  </PaginaDelBuscador>,
)

describe('PaginaDelBuscador', () => {
  const cierre = /<aside class="[^"]*" aria-labelledby="titulo-compartir">(.*?)<\/aside>/.exec(html)

  it('tras la vista ofrece compartirla por las cinco redes y copiar su enlace', () => {
    expect(cierre?.[1]).toContain('<h2 id="titulo-compartir">¿Te sirvió el buscador?</h2>')
    expect(cierre?.[1]?.match(/data-red="/g)).toHaveLength(5)
    expect(cierre?.[1]).toContain('<span>Copiar enlace</span>')
    expect(html.indexOf('Resultados')).toBeLessThan(html.indexOf('titulo-compartir'))
  })

  it('comparte la vista actual, con su búsqueda, y no la raíz del buscador', () => {
    const texto = encodeURIComponent(`Código de producto SUNAT: gaseosa ${URL_DE_LA_VISTA}`)

    expect(cierre?.[1]).toContain(`href="https://wa.me/?text=${texto}"`)
  })
})
