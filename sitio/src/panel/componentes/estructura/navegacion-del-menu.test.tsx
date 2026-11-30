import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { menuDelPanel } from '../../dominio/menu-del-panel'

const ruta = vi.hoisted(() => ({ actual: '/panel' }))

vi.mock('next/navigation', () => ({ usePathname: () => ruta.actual }))

const { NavegacionDelMenu } = await import('./navegacion-del-menu')

const dibujar = (rol: 'administrador' | 'editor', mensajesNuevos: number | null = 0) =>
  renderToStaticMarkup(<NavegacionDelMenu grupos={menuDelPanel(rol, { mensajesNuevos })} />)

describe('NavegacionDelMenu', () => {
  it('los enlaces son el inicio (página actual), los mensajes, los planes, las áreas, la página de inicio, las sedes, los clientes, la guía, las publicaciones, las imágenes y, para el administrador, los usuarios, los datos del estudio y el menú del sitio', () => {
    const html = dibujar('administrador')
    expect(html.match(/<a /g)).toHaveLength(13)
    expect(html).toMatch(/<a [^>]*href="\/panel\/publicaciones"/)
    expect(html).toMatch(/<a [^>]*href="\/panel\/datos-del-estudio"/)
    expect(html).toMatch(/<a [^>]*href="\/panel\/menu-del-sitio"/)
    expect(html).toMatch(/<a aria-current="page"[^>]*href="\/panel"/)
    expect(html).toMatch(/<a [^>]*href="\/panel\/mensajes"/)
    expect(html).toMatch(/<a [^>]*href="\/panel\/planes"/)
    expect(html).toMatch(/<a [^>]*href="\/panel\/areas"/)
    expect(html).toMatch(/<a [^>]*href="\/panel\/pagina-de-inicio"/)
    expect(html).toMatch(/<a [^>]*href="\/panel\/sedes"/)
    expect(html).toMatch(/<a [^>]*href="\/panel\/clientes"/)
    expect(html).toMatch(/<a [^>]*href="\/panel\/guia"/)
    expect(html).toMatch(/<a [^>]*href="\/panel\/imagenes"/)
    expect(html).toMatch(/<a [^>]*href="\/panel\/usuarios"/)
    expect(html).not.toMatch(/<a aria-current="page"[^>]*href="\/panel\/mensajes"/)
    expect(dibujar('editor').match(/<a /g)).toHaveLength(10)
  })

  it('ya no queda ninguna sección «Próximamente» ni enlaces vacíos', () => {
    const html = dibujar('administrador')
    expect(html).not.toContain('Próximamente')
    expect(html).not.toContain('href="#"')
  })

  it('en la edición de una publicación y en «Categorías y etiquetas», «Publicaciones» queda marcada', () => {
    for (const actual of [
      '/panel/publicaciones/5',
      '/panel/publicaciones/categorias-y-etiquetas',
    ]) {
      ruta.actual = actual
      const html = dibujar('editor')
      ruta.actual = '/panel'
      expect(html).toMatch(/<a aria-current="page"[^>]*href="\/panel\/publicaciones"/)
      expect(html.match(/aria-current="page"/g)).toHaveLength(1)
    }
  })

  it('en la edición de un área, «Áreas de servicio» queda marcada', () => {
    ruta.actual = '/panel/areas/3'
    const html = dibujar('editor')
    ruta.actual = '/panel'
    expect(html).toMatch(/<a aria-current="page"[^>]*href="\/panel\/areas"/)
    expect(html.match(/aria-current="page"/g)).toHaveLength(1)
  })

  it('en «Valores», «Página de inicio» queda marcada; en «Filas de la tabla», «Planes»', () => {
    ruta.actual = '/panel/pagina-de-inicio/valores'
    const valores = dibujar('editor')
    ruta.actual = '/panel/planes/filas'
    const filas = dibujar('editor')
    ruta.actual = '/panel'
    expect(valores).toMatch(/<a aria-current="page"[^>]*href="\/panel\/pagina-de-inicio"/)
    expect(filas).toMatch(/<a aria-current="page"[^>]*href="\/panel\/planes"/)
  })

  it('en la edición de un plan, «Planes» queda marcado y el inicio no', () => {
    ruta.actual = '/panel/planes/7'
    const html = dibujar('editor')
    ruta.actual = '/panel'
    expect(html).toMatch(/<a aria-current="page"[^>]*href="\/panel\/planes"/)
    expect(html).not.toMatch(/<a aria-current="page"[^>]*href="\/panel"/)
  })

  it('en la edición de una sede, «Sedes» queda marcado', () => {
    ruta.actual = '/panel/sedes/2'
    const html = dibujar('editor')
    ruta.actual = '/panel'
    expect(html).toMatch(/<a aria-current="page"[^>]*href="\/panel\/sedes"/)
    expect(html.match(/aria-current="page"/g)).toHaveLength(1)
  })

  it('el editor no ve la sección de administración', () => {
    expect(dibujar('editor')).not.toContain('Usuarios')
    expect(dibujar('editor')).not.toContain('Datos del estudio')
    expect(dibujar('editor')).not.toContain('Menú del sitio')
    expect(dibujar('administrador')).toContain('Usuarios')
  })

  it('muestra el contador de mensajes nuevos con un texto para lectores de pantalla', () => {
    expect(dibujar('editor', 4)).toContain('4<span class="sr-only"> sin atender</span>')
    expect(dibujar('editor', 0)).not.toContain('sin atender')
  })
})
