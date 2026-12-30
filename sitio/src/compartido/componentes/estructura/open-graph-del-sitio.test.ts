import { describe, expect, it } from 'vitest'

import { conOpenGraphDelSitio } from './open-graph-del-sitio'

const IMAGEN_DEL_SITIO = [{ url: '/sitio.jpg', width: 1200, height: 400, alt: 'Estudio' }]
const DEL_LAYOUT = {
  openGraph: { siteName: 'Estudio Contable JJMM', locale: 'es_PE', images: IMAGEN_DEL_SITIO },
}

describe('conOpenGraphDelSitio', () => {
  it('una página sin imagen hereda la del sitio, con su nombre y su localidad', () => {
    const pagina = { title: 'Blog', openGraph: { type: 'website' as const, title: 'Blog' } }

    expect(conOpenGraphDelSitio(pagina, DEL_LAYOUT)).toEqual({
      title: 'Blog',
      openGraph: {
        type: 'website',
        title: 'Blog',
        siteName: 'Estudio Contable JJMM',
        locale: 'es_PE',
        images: IMAGEN_DEL_SITIO,
      },
    })
  })

  it('una página con imagen propia la conserva', () => {
    const propia = [{ url: '/igv.jpg', width: 1200, height: 630, alt: 'IGV' }]
    const pagina = { openGraph: { type: 'article' as const, title: 'IGV', images: propia } }

    expect(conOpenGraphDelSitio(pagina, DEL_LAYOUT).openGraph).toMatchObject({
      siteName: 'Estudio Contable JJMM',
      images: propia,
    })
  })

  it('una imagen propia sin definir no tapa la del sitio', () => {
    const pagina = { openGraph: { type: 'article' as const, images: undefined } }

    expect(conOpenGraphDelSitio(pagina, DEL_LAYOUT).openGraph).toMatchObject({
      images: IMAGEN_DEL_SITIO,
    })
  })

  it('sin Open Graph en el layout, la página queda como estaba', () => {
    const pagina = { title: 'Blog', openGraph: { type: 'website' as const, title: 'Blog' } }

    expect(conOpenGraphDelSitio(pagina, { openGraph: null })).toEqual(pagina)
  })
})
