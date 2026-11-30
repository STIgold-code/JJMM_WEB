import { afterEach, describe, expect, it, vi } from 'vitest'

import { accesoAlAdmin } from './acceso-al-admin'

const con = (user: Record<string, unknown> | null) => ({ req: { user } }) as never

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('accesoAlAdmin', () => {
  it('sin CORREOS_CON_ACCESO_TECNICO entra el administrador y no el editor', () => {
    vi.stubEnv('CORREOS_CON_ACCESO_TECNICO', '')
    expect(accesoAlAdmin(con({ rol: 'administrador', email: 'a@jjmm.pe' }))).toBe(true)
    expect(accesoAlAdmin(con({ rol: 'editor', email: 'e@jjmm.pe' }))).toBe(false)
  })

  it('con la variable, solo los correos de la lista', () => {
    vi.stubEnv('CORREOS_CON_ACCESO_TECNICO', 'Dev@Ejemplo.pe')
    expect(accesoAlAdmin(con({ rol: 'administrador', email: 'dev@ejemplo.pe' }))).toBe(true)
    expect(accesoAlAdmin(con({ rol: 'administrador', email: 'a@jjmm.pe' }))).toBe(false)
    expect(accesoAlAdmin(con(null))).toBe(false)
  })
})
