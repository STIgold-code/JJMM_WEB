import type { Rol } from '@/compartido/dominio/roles'

// Reglas que protegen el acceso al panel: sin un administrador nadie podría crear cuentas ni
// cambiar el menú o los datos del estudio. El panel las aplica antes de escribir (con mensajes a
// la medida) y la colección `usuarios` las vuelve a aplicar en sus hooks, que mandan para
// cualquier camino: el panel, el /motor y la API.
export const ERROR_ELIMINAR_TU_CUENTA = 'No puedes eliminar tu propia cuenta.'
export const ERROR_ELIMINAR_AL_ULTIMO =
  'Es el único administrador del panel: no se puede eliminar. Nombra antes a otro administrador.'
export const ERROR_DEGRADAR_AL_ULTIMO =
  'Es el único administrador del panel: si pasa a editor, nadie podrá crear cuentas. Nombra antes a otro administrador.'

interface CuentaConRol {
  id: number
  rol: Rol
}

// La cuenta es administradora y no hay otra que lo sea.
function esElUltimoAdministrador(cuentas: readonly CuentaConRol[], id: number): boolean {
  const administradores = cuentas.filter((cuenta) => cuenta.rol === 'administrador')
  return administradores.length === 1 && administradores[0]?.id === id
}

export function motivoParaNoEliminar(
  cuentas: readonly CuentaConRol[],
  { objetivo, actor }: { objetivo: number; actor: number },
): string | null {
  if (objetivo === actor) return ERROR_ELIMINAR_TU_CUENTA
  if (esElUltimoAdministrador(cuentas, objetivo)) return ERROR_ELIMINAR_AL_ULTIMO
  return null
}

// Vale también para quien se cambia el rol a sí mismo: el último administrador no deja de serlo.
export function motivoParaNoCambiarElRol(
  cuentas: readonly CuentaConRol[],
  { objetivo, rolNuevo }: { objetivo: number; actor: number; rolNuevo: Rol },
): string | null {
  if (rolNuevo === 'administrador') return null
  return esElUltimoAdministrador(cuentas, objetivo) ? ERROR_DEGRADAR_AL_ULTIMO : null
}

// La misma regla vista desde la colección, que no tiene la lista: solo sabe el rol de la cuenta
// antes y después del cambio (`null` = se elimina) y cuántos administradores más quedan.
export interface CambioDeCuenta {
  rolAntes: string | null | undefined
  // `undefined` = el rol no cambia; `null` = la cuenta se elimina.
  rolDespues: string | null | undefined
  otrosAdministradores: number
}

export function motivoParaQuitarAlUltimo(cambio: CambioDeCuenta): string | null {
  const { rolAntes, rolDespues, otrosAdministradores } = cambio
  if (rolAntes !== 'administrador' || otrosAdministradores > 0) return null
  if (rolDespues === null) return ERROR_ELIMINAR_AL_ULTIMO
  if (rolDespues === undefined || rolDespues === 'administrador') return null
  return ERROR_DEGRADAR_AL_ULTIMO
}

// Si la regla aplica, hay que contar los demás administradores (así la colección solo consulta
// la base cuando hace falta).
export const quitaUnAdministrador = ({
  rolAntes,
  rolDespues,
}: Omit<CambioDeCuenta, 'otrosAdministradores'>) =>
  rolAntes === 'administrador' && rolDespues !== undefined && rolDespues !== 'administrador'
