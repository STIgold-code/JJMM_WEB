import type { FieldHook } from 'payload'
import { describe, expect, it } from 'vitest'

import {
  calcularPalabraNormalizada,
  coleccionEquivalenciasDeProducto,
  validarPalabra,
  validarTermino,
} from './coleccion-equivalencias-de-producto'

// Los hooks de Payload esperan todos sus argumentos; la prueba pasa solo los que usa cada uno.
type HookDePrueba = (argumentos: Record<string, unknown>) => unknown
const llamar = (hook: FieldHook | undefined, argumentos: Record<string, unknown>) =>
  (hook as HookDePrueba | undefined)?.(argumentos)

const campo = (nombre: string) =>
  coleccionEquivalenciasDeProducto.fields.find((c) => 'name' in c && c.name === nombre)

const hooksDe = (nombre: string) => {
  const encontrado = campo(nombre)
  return encontrado && 'hooks' in encontrado ? encontrado.hooks : undefined
}

describe('colección equivalencias-de-producto', () => {
  it('valida la palabra y el término con las reglas del dominio', () => {
    expect(validarPalabra('  Gaseosa ')).toBe(true)
    expect(validarPalabra('')).toBe('Escribe la palabra.')
    expect(validarPalabra(undefined)).toBe('Escribe la palabra.')
    expect(validarPalabra('5020')).toMatch(/solo números/)
    expect(validarTermino('refrescos')).toBe(true)
    expect(validarTermino('x')).toBe('Usa al menos 2 caracteres.')
  })

  it('guarda la palabra en minúsculas y los dos textos sin espacios sobrantes', () => {
    const palabra = hooksDe('palabra')?.beforeValidate?.[0]
    const termino = hooksDe('termino')?.beforeValidate?.[0]
    expect(llamar(palabra, { value: '  Agua   MINERAL ' })).toBe('agua mineral')
    expect(llamar(termino, { value: ' Teléfonos   móviles ' })).toBe('Teléfonos móviles')
  })

  it('la forma única de la palabra no distingue acentos ni mayúsculas', () => {
    expect(llamar(calcularPalabraNormalizada, { siblingData: { palabra: 'Celulár' } })).toBe(
      'celular',
    )
  })

  it('al cambiar solo el término, la forma única sale de la palabra guardada', () => {
    const argumentos = {
      siblingData: { termino: 'calzado' },
      originalDoc: { palabra: 'Zapatilla' },
    }
    expect(llamar(calcularPalabraNormalizada, argumentos)).toBe('zapatilla')
  })

  it('la forma única es la que el índice hace única y el panel no la edita', () => {
    const normalizada = campo('palabraNormalizada')
    expect(normalizada).toMatchObject({ unique: true, admin: { hidden: true } })
  })
})
