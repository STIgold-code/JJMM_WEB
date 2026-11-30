import { validateUrl } from '@payloadcms/richtext-lexical'
import { describe, expect, it } from 'vitest'

import { tipoDeEnlace } from '@/modulos/blog/dominio/enlaces-del-contenido'

// El campo de enlace de Payload reescribe (`encodeURIComponent`) toda dirección que no pase su
// `validateUrl` antes de guardar: cada dirección que acepta el panel debe pasarla tal cual.
const ACEPTADAS = [
  'https://www.sunat.gob.pe/',
  'https://www.sunat.gob.pe/orientacion/igv?tema=plazos&anio=2026#cronograma',
  'https://orientacion.sunat.gob.pe/sites/default/files/a_b-c.pdf',
  '/guia',
  '/blog/cierre-del-mes',
  '/#contacto',
  '/blog?pagina=2',
  'mailto:contacto@jjmm.pe',
  'tel:951965242',
  'tel:+51952249102',
]

describe('las direcciones que acepta el panel y el campo de enlace de Payload', () => {
  it('Payload las guarda sin reescribirlas', () => {
    for (const url of ACEPTADAS) {
      expect(tipoDeEnlace(url), url).not.toBeNull()
      expect(validateUrl(url), url).toBe(true)
    }
  })
})
