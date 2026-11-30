import { describe, expect, it, vi } from 'vitest'

import type { UsoDeImagen } from '@/compartido/dominio/usos-de-medios'

import {
  ERROR_DE_DATOS_DE_IMAGEN,
  eliminarImagen,
  type RepositorioDeEscrituraDeImagenes,
} from './gestionar-imagenes'

const USO: UsoDeImagen = { medio: 3, lugar: 'clientes', texto: 'Cliente «Cadex»' }

function repositorio(usos: UsoDeImagen[][]): RepositorioDeEscrituraDeImagenes {
  const usosDe = vi.fn()
  for (const lectura of usos) usosDe.mockResolvedValueOnce(lectura)
  return {
    usosDe,
    subir: vi.fn(),
    guardarTextoAlternativo: vi.fn(),
    eliminar: vi.fn().mockResolvedValue({ estado: 'invalido', campos: [] }),
  }
}

describe('eliminarImagen cuando la colección rechaza el borrado (400)', () => {
  it('si alguien puso la imagen en uso mientras tanto, dice dónde se usa ahora', async () => {
    const repo = repositorio([[], [USO]])
    expect(await eliminarImagen(repo, { id: 3, rol: 'administrador' })).toEqual({
      ok: false,
      error:
        'No se puede eliminar: la imagen se usa en un lugar (Cliente «Cadex»). Reemplázala allí primero.',
    })
    expect(repo.usosDe).toHaveBeenCalledTimes(2)
  })

  it('si sigue sin uso, es un rechazo de datos como cualquier otro', async () => {
    const repo = repositorio([[], []])
    expect(await eliminarImagen(repo, { id: 3, rol: 'administrador' })).toEqual({
      ok: false,
      error: ERROR_DE_DATOS_DE_IMAGEN,
    })
  })
})
