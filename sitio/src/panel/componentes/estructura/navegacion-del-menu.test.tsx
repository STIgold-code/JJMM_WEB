import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { menuDelPanel } from '../../dominio/menu-del-panel'

const ruta = vi.hoisted(() => ({ actual: '/admin' }))

vi.mock('next/navigation', () => ({ usePathname: () => ruta.actual }))

const { NavegacionDelMenu } = await import('./navegacion-del-menu')

const dibujar = (rol: 'administrador' | 'editor', mensajesNuevos: number | null = 0) =>
  renderToStaticMarkup(<NavegacionDelMenu grupos={menuDelPanel(rol, { mensajesNuevos })} />)

describe('NavegacionDelMenu', () => {
  it('los enlaces son el inicio (página actual), los mensajes, los planes, las áreas, la página de inicio, las sedes, los clientes, la guía, las publicaciones, el buscador de códigos, las imágenes y, para el administrador, los usuarios, los datos del estudio y el menú del sitio', () => {
    const html = dibujar('administrador')
    expect(html.match(/<a /g)).toHaveLength(14)
    expect(html).toMatch(/<a [^>]*href="\/admin\/publicaciones"/)
    expect(html).toMatch(/<a [^>]*href="\/admin\/codigo-de-producto"/)
    expect(html).toMatch(/<a [^>]*href="\/admin\/datos-del-estudio"/)
    expect(html).toMatch(/<a [^>]*href="\/admin\/menu-del-sitio"/)
    expect(html).toMatch(/<a aria-current="page"[^>]*href="\/admin"/)
    expect(html).toMatch(/<a [^>]*href="\/admin\/mensajes"/)
    expect(html).toMatch(/<a [^>]*href="\/admin\/planes"/)
    expect(html).toMatch(/<a [^>]*href="\/admin\/areas"/)
    expect(html).toMatch(/<a [^>]*href="\/admin\/pagina-de-inicio"/)
    expect(html).toMatch(/<a [^>]*href="\/admin\/sedes"/)
    expect(html).toMatch(/<a [^>]*href="\/admin\/clientes"/)
    expect(html).toMatch(/<a [^>]*href="\/admin\/guia"/)
    expect(html).toMatch(/<a [^>]*href="\/admin\/imagenes"/)
    expect(html).toMatch(/<a [^>]*href="\/admin\/usuarios"/)
    expect(html).not.toMatch(/<a aria-current="page"[^>]*href="\/admin\/mensajes"/)
    expect(dibujar('editor').match(/<a /g)).toHaveLength(11)
  })

  it('ya no queda ninguna sección «Próximamente» ni enlaces vacíos', () => {
    const html = dibujar('administrador')
    expect(html).not.toContain('Próximamente')
    expect(html).not.toContain('href="#"')
  })

  it('en la edición de una publicación y en «Categorías y etiquetas», «Publicaciones» queda marcada', () => {
    for (const actual of [
      '/admin/publicaciones/5',
      '/admin/publicaciones/categorias-y-etiquetas',
    ]) {
      ruta.actual = actual
      const html = dibujar('editor')
      ruta.actual = '/admin'
      expect(html).toMatch(/<a aria-current="page"[^>]*href="\/admin\/publicaciones"/)
      expect(html.match(/aria-current="page"/g)).toHaveLength(1)
    }
  })

  it('en la edición de un área, «Áreas de servicio» queda marcada', () => {
    ruta.actual = '/admin/areas/3'
    const html = dibujar('editor')
    ruta.actual = '/admin'
    expect(html).toMatch(/<a aria-current="page"[^>]*href="\/admin\/areas"/)
    expect(html.match(/aria-current="page"/g)).toHaveLength(1)
  })

  it('en «Valores», «Página de inicio» queda marcada; en «Filas de la tabla», «Planes»', () => {
    ruta.actual = '/admin/pagina-de-inicio/valores'
    const valores = dibujar('editor')
    ruta.actual = '/admin/planes/filas'
    const filas = dibujar('editor')
    ruta.actual = '/admin'
    expect(valores).toMatch(/<a aria-current="page"[^>]*href="\/admin\/pagina-de-inicio"/)
    expect(filas).toMatch(/<a aria-current="page"[^>]*href="\/admin\/planes"/)
  })

  it('en la edición de un plan, «Planes» queda marcado y el inicio no', () => {
    ruta.actual = '/admin/planes/7'
    const html = dibujar('editor')
    ruta.actual = '/admin'
    expect(html).toMatch(/<a aria-current="page"[^>]*href="\/admin\/planes"/)
    expect(html).not.toMatch(/<a aria-current="page"[^>]*href="\/admin"/)
  })

  it('en la edición de una sede, «Sedes» queda marcado', () => {
    ruta.actual = '/admin/sedes/2'
    const html = dibujar('editor')
    ruta.actual = '/admin'
    expect(html).toMatch(/<a aria-current="page"[^>]*href="\/admin\/sedes"/)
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
