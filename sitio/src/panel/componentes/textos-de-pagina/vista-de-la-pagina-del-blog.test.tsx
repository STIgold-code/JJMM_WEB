import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import type { TextosDePaginaGuardados } from '../../dominio/textos-de-pagina'
import { VistaDeLaPaginaDelBlog } from './vista-de-la-pagina-del-blog'

const GUARDADOS: TextosDePaginaGuardados = {
  pagina: 'blog',
  formulario: {},
  actualizadoEn: null,
  google: { nombreDelSitio: 'JJMM', descripcionDelSitio: '' },
  whatsapp: 'https://wa.me/51951965242',
}

describe('VistaDeLaPaginaDelBlog', () => {
  it('muestra el título, la introducción y el estado vacío con sus dos botones', () => {
    const html = renderToStaticMarkup(
      <VistaDeLaPaginaDelBlog
        formulario={{ titulo: 'Blog', introduccion: 'Novedades', textoSinPublicaciones: 'Pronto.' }}
        guardados={GUARDADOS}
      />,
    )

    expect(html).toContain('>Blog</span>')
    expect(html).toContain('>Novedades</p>')
    expect(html).toContain('>Pronto.</p>')
    expect(html).toContain('>Escríbenos por WhatsApp</span>')
    expect(html).toContain('>Ver la guía de clientes</span>')
    expect(html).not.toContain('<a ')
  })

  it('sin WhatsApp en «Datos del estudio» solo muestra la guía y explica por qué', () => {
    const html = renderToStaticMarkup(
      <VistaDeLaPaginaDelBlog formulario={{}} guardados={{ ...GUARDADOS, whatsapp: null }} />,
    )

    expect(html).not.toContain('Escríbenos por WhatsApp')
    expect(html).toContain('Sin introducción.')
    expect(html).toContain('aparece cuando «Datos del estudio» tiene un celular de WhatsApp')
  })
})
