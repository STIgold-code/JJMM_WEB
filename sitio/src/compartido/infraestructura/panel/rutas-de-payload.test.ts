import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import { RUTAS_DE_PAYLOAD } from './configuracion-del-panel'

const APP = fileURLToPath(new URL('../../../app', import.meta.url))
const existe = (ruta: string) => existsSync(path.join(APP, ruta))

// /admin es del panel propio; la interfaz de Payload vive en /motor. Payload busca su carpeta
// (y su `importMap.js`) en `app/(payload)<routes.admin>/`, así que la carpeta debe llamarse igual
// que la ruta, y ninguna otra puede servir /admin.
describe('rutas de Payload', () => {
  it('la interfaz de Payload está en /motor, con su carpeta y su mapa de componentes', () => {
    expect(RUTAS_DE_PAYLOAD).toEqual({ admin: '/motor' })
    expect(existe('(payload)/motor/[[...segments]]/page.tsx')).toBe(true)
    expect(existe('(payload)/motor/importMap.js')).toBe(true)
  })

  it('/admin queda solo para el panel propio y /panel ya no tiene pantallas', () => {
    expect(existe('(payload)/admin')).toBe(false)
    expect(existe('(panel)/admin/(escritorio)/page.tsx')).toBe(true)
    expect(existe('(panel)/admin/ingreso/page.tsx')).toBe(true)
    expect(existe('(panel)/panel')).toBe(false)
  })
})
