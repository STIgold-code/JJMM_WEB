import { describe, expect, it } from 'vitest'

import { abreEnPestanaNueva, errorDeEnlace, tipoDeEnlace } from './enlaces-del-contenido'

describe('tipoDeEnlace', () => {
  it('acepta https con dominio, rutas del sitio, correos y celulares', () => {
    expect(tipoDeEnlace('https://www.sunat.gob.pe/orientacion?tema=igv#plazos')).toBe('externo')
    expect(tipoDeEnlace('/guia')).toBe('interno')
    expect(tipoDeEnlace('/blog/cierre-del-mes#documentos')).toBe('interno')
    expect(tipoDeEnlace('/#contacto')).toBe('interno')
    expect(tipoDeEnlace('mailto:contacto@jjmm.pe')).toBe('correo')
    expect(tipoDeEnlace('tel:951965242')).toBe('telefono')
    expect(tipoDeEnlace('tel:+51952249102')).toBe('telefono')
  })

  it('rechaza esquemas peligrosos o ajenos y direcciones que no son de este sitio', () => {
    const rechazadas = [
      'javascript:alert(1)',
      'JAVASCRIPT:alert(1)',
      ' javascript:alert(1)',
      'data:text/html;base64,PHNjcmlwdD4=',
      'vbscript:msgbox(1)',
      'http://www.sunat.gob.pe',
      'ftp://archivos.pe',
      'file:///etc/passwd',
      '//evil.com/x',
      '/\\evil.com',
      'https://localhost/x',
      'https://usuario:clave@sunat.gob.pe',
      'https://sunat.gob.pe/a b',
      'guia',
      '#contacto',
      '',
    ]
    for (const url of rechazadas) expect(tipoDeEnlace(url), url).toBeNull()
  })

  it('un teléfono fijo no se publica (S9) y un correo debe tener dominio', () => {
    expect(tipoDeEnlace('tel:014567890')).toBeNull()
    expect(tipoDeEnlace('mailto:contacto')).toBeNull()
    expect(tipoDeEnlace('mailto:a@b.pe?subject=hola')).toBeNull()
  })

  it('rechaza rutas internas con caracteres que Payload reescribiría', () => {
    expect(tipoDeEnlace('/blog/artículo')).toBeNull()
    expect(tipoDeEnlace('/guia?x=<script>')).toBeNull()
  })

  it('rechaza direcciones demasiado largas', () => {
    expect(tipoDeEnlace(`https://sunat.gob.pe/${'a'.repeat(2000)}`)).toBeNull()
  })
})

describe('reglas visibles del enlace', () => {
  it('solo los enlaces a otros sitios abren en una pestaña nueva', () => {
    expect(abreEnPestanaNueva('externo')).toBe(true)
    for (const tipo of ['interno', 'correo', 'telefono'] as const)
      expect(abreEnPestanaNueva(tipo)).toBe(false)
  })

  it('explica qué direcciones se aceptan', () => {
    expect(errorDeEnlace('')).toBe('Escribe la dirección del enlace.')
    expect(errorDeEnlace('javascript:alert(1)')).toMatch(/https:\/\//)
    expect(errorDeEnlace('/guia')).toBeNull()
  })
})
