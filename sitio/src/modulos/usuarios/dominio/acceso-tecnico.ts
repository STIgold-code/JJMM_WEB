import { esAdministrador, esDelEquipo, type UsuarioConRol } from '@/compartido/dominio/roles'

// Quién puede entrar a la interfaz de Payload (/motor). El equipo trabaja en el panel propio
// (/admin); /motor queda como respaldo técnico del desarrollador. La lista sale de una variable de entorno
// con correos separados por comas (sin distinguir mayúsculas ni espacios). Nunca se registra.
export const VARIABLE_DE_ACCESO_TECNICO = 'CORREOS_CON_ACCESO_TECNICO'

interface CuentaConCorreo extends UsuarioConRol {
  email?: string | null
}

const normalizar = (correo: string): string => correo.trim().toLowerCase()

// `null`: la variable no está definida o no trae ningún correo.
export function leerCorreosConAccesoTecnico(valor: string | undefined): ReadonlySet<string> | null {
  const correos = (valor ?? '').split(',').map(normalizar).filter(Boolean)
  return correos.length > 0 ? new Set(correos) : null
}

// Sin lista, entran los administradores y nunca un editor: así una variable olvidada no deja a
// nadie fuera. Con lista, solo esos correos, y siempre que sean cuentas del equipo.
export function puedeEntrarAlAdmin(
  cuenta: CuentaConCorreo | null | undefined,
  correos: ReadonlySet<string> | null,
): boolean {
  if (!cuenta || !esDelEquipo(cuenta)) return false
  if (correos === null) return esAdministrador(cuenta)
  return typeof cuenta.email === 'string' && correos.has(normalizar(cuenta.email))
}
