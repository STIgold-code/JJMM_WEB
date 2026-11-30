import { describe, expect, it, vi } from 'vitest'

import { ERROR_DE_CORREO } from '../dominio/respuesta-al-mensaje'
import {
  ERROR_CLAVES_DISTINTAS,
  ERROR_CORREO_IGUAL_AL_ACTUAL,
  ERROR_SIN_CLAVE_ACTUAL,
} from '../dominio/validacion-de-mi-cuenta'
import {
  cambiarMiClave,
  cambiarMiCorreo,
  ERROR_CORREO_EN_USO,
  ERROR_AL_GUARDAR_LA_CUENTA,
  ERROR_CLAVE_ACTUAL_INCORRECTA,
  ERROR_CUENTA_BLOQUEADA,
  guardarMiNombre,
  type RepositorioDeMiCuenta,
  type VerificacionDeClave,
} from './mi-cuenta'

function repositorio(verificacion: VerificacionDeClave = 'correcta') {
  return {
    guardarNombre: vi.fn<RepositorioDeMiCuenta['guardarNombre']>(async () => ({ estado: 'hecho' })),
    verificarClave: vi.fn<RepositorioDeMiCuenta['verificarClave']>(async () => verificacion),
    cambiarClave: vi.fn<RepositorioDeMiCuenta['cambiarClave']>(async () => ({ estado: 'hecho' })),
    cambiarCorreo: vi.fn<RepositorioDeMiCuenta['cambiarCorreo']>(async () => ({ estado: 'hecho' })),
  } satisfies RepositorioDeMiCuenta
}

const CAMBIO = {
  actual: 'clave de antes',
  nueva: 'clave nueva larga',
  repetida: 'clave nueva larga',
}

describe('guardarMiNombre', () => {
  it('guarda solo el nombre recortado', async () => {
    const repo = repositorio()
    const estado = await guardarMiNombre(repo, { nombre: ' Carmen ', rol: 'administrador' })
    expect(estado.estado).toBe('guardado')
    expect(repo.guardarNombre).toHaveBeenCalledWith('Carmen')
  })

  it('un rechazo de la colección es un aviso, no una excepción', async () => {
    const repo = repositorio()
    repo.guardarNombre.mockResolvedValueOnce({ estado: 'prohibido' })
    expect(await guardarMiNombre(repo, { nombre: 'Carmen' })).toEqual({
      estado: 'error',
      error: ERROR_AL_GUARDAR_LA_CUENTA,
    })
  })
})

describe('cambiarMiClave', () => {
  it('verifica la actual y luego guarda la nueva', async () => {
    const repo = repositorio()
    expect((await cambiarMiClave(repo, CAMBIO)).estado).toBe('cambiada')
    expect(repo.verificarClave).toHaveBeenCalledWith('clave de antes')
    expect(repo.cambiarClave).toHaveBeenCalledWith('clave nueva larga')
  })

  it('con la actual incorrecta no cambia nada y lo dice en su campo', async () => {
    const repo = repositorio('incorrecta')
    expect(await cambiarMiClave(repo, CAMBIO)).toEqual({
      estado: 'invalido',
      errores: { actual: ERROR_CLAVE_ACTUAL_INCORRECTA },
    })
    expect(repo.cambiarClave).not.toHaveBeenCalled()
  })

  it('con la cuenta bloqueada por intentos no cambia nada', async () => {
    const repo = repositorio('bloqueada')
    expect(await cambiarMiClave(repo, CAMBIO)).toEqual({
      estado: 'error',
      error: ERROR_CUENTA_BLOQUEADA,
    })
    expect(repo.cambiarClave).not.toHaveBeenCalled()
  })

  it('un formulario inválido no verifica ni escribe (no gasta un intento)', async () => {
    const repo = repositorio()
    expect(await cambiarMiClave(repo, { ...CAMBIO, repetida: 'otra cosa larga' })).toEqual({
      estado: 'invalido',
      errores: { repetida: ERROR_CLAVES_DISTINTAS },
    })
    expect(repo.verificarClave).not.toHaveBeenCalled()
    expect(repo.cambiarClave).not.toHaveBeenCalled()
  })
})

describe('cambiarMiCorreo', () => {
  const ACTUAL = 'gerencia@jjmm.pe'
  const cambio = (formulario: unknown) => ({ formulario, correoActual: ACTUAL })

  it('verifica la contraseña actual y guarda el correo nuevo en minúsculas', async () => {
    const repo = repositorio()
    const estado = await cambiarMiCorreo(
      repo,
      cambio({ correo: ' Nuevo@JJMM.pe ', clave: 'mi clave' }),
    )
    expect(estado).toMatchObject({ estado: 'cambiado', correo: 'nuevo@jjmm.pe' })
    expect(repo.verificarClave).toHaveBeenCalledWith('mi clave')
    expect(repo.cambiarCorreo).toHaveBeenCalledWith('nuevo@jjmm.pe')
    expect(JSON.stringify(estado)).not.toContain('mi clave')
  })

  it('con la contraseña equivocada o la cuenta bloqueada no cambia nada', async () => {
    const incorrecta = repositorio('incorrecta')
    expect(await cambiarMiCorreo(incorrecta, cambio({ correo: 'n@jjmm.pe', clave: 'x' }))).toEqual({
      estado: 'invalido',
      errores: { clave: ERROR_CLAVE_ACTUAL_INCORRECTA },
    })
    const bloqueada = repositorio('bloqueada')
    expect(await cambiarMiCorreo(bloqueada, cambio({ correo: 'n@jjmm.pe', clave: 'x' }))).toEqual({
      estado: 'error',
      error: ERROR_CUENTA_BLOQUEADA,
    })
    expect(incorrecta.cambiarCorreo).not.toHaveBeenCalled()
    expect(bloqueada.cambiarCorreo).not.toHaveBeenCalled()
  })

  it('un correo inválido, el mismo de antes o sin contraseña no gasta un intento de ingreso', async () => {
    const repo = repositorio()
    expect(await cambiarMiCorreo(repo, cambio({ correo: 'sin-arroba', clave: '' }))).toEqual({
      estado: 'invalido',
      errores: { correo: ERROR_DE_CORREO, clave: ERROR_SIN_CLAVE_ACTUAL },
    })
    expect(await cambiarMiCorreo(repo, cambio({ correo: 'GERENCIA@jjmm.pe', clave: 'x' }))).toEqual(
      {
        estado: 'invalido',
        errores: { correo: ERROR_CORREO_IGUAL_AL_ACTUAL },
      },
    )
    expect(repo.verificarClave).not.toHaveBeenCalled()
  })

  it('un correo que ya usa otra cuenta (400 en email) vuelve al campo', async () => {
    const repo = repositorio()
    repo.cambiarCorreo.mockResolvedValueOnce({ estado: 'invalido', campos: ['email'] })
    expect(await cambiarMiCorreo(repo, cambio({ correo: 'otra@jjmm.pe', clave: 'x' }))).toEqual({
      estado: 'invalido',
      errores: { correo: ERROR_CORREO_EN_USO },
    })
    repo.cambiarCorreo.mockResolvedValueOnce({ estado: 'prohibido' })
    expect(await cambiarMiCorreo(repo, cambio({ correo: 'otra@jjmm.pe', clave: 'x' }))).toEqual({
      estado: 'error',
      error: ERROR_AL_GUARDAR_LA_CUENTA,
    })
  })
})
