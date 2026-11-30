import { describe, expect, it, vi } from 'vitest'

const { redirect } = vi.hoisted(() => ({
  redirect: vi.fn((): never => {
    throw new Error('NEXT_REDIRECT')
  }),
}))
vi.mock('next/navigation', () => ({ redirect }))

import { RedirigirAlPanel } from './redirigir-al-panel'

describe('RedirigirAlPanel', () => {
  it('lleva al panel propio en vez de dibujar la pantalla «sin autorización» de Payload', () => {
    expect(() => RedirigirAlPanel()).toThrow('NEXT_REDIRECT')
    expect(redirect).toHaveBeenCalledWith('/panel')
  })
})
