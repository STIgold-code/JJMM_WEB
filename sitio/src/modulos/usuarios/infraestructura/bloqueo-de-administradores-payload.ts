import { sql } from '@payloadcms/db-postgres'
import type { PayloadRequest } from 'payload'

// Candado de PostgreSQL para los cambios que quitan un administrador (`pg_advisory_xact_lock`).
// Se toma dentro de la transacción de la operación y se suelta solo al confirmarla o deshacerla:
// dos peticiones simultáneas que quitan administradores distintos se hacen una después de la
// otra, y la segunda cuenta los administradores con lo que la primera ya confirmó. Sin
// transacción (la base no la admite o la llamada la desactivó) no hay candado: la regla se
// aplica igual, pero dos peticiones al mismo milisegundo podrían pasar las dos.
export const CLAVE_DEL_CANDADO_DE_ADMINISTRADORES = 4_826_101

// La transacción de Drizzle de la sesión: Payload no exporta su tipo, así que se comprueba que
// tenga `execute` antes de usarla.
interface TransaccionDeDrizzle {
  execute: (consulta: ReturnType<typeof sql>) => Promise<unknown>
}

const esTransaccion = (valor: unknown): valor is TransaccionDeDrizzle =>
  typeof valor === 'object' &&
  valor !== null &&
  'execute' in valor &&
  typeof valor.execute === 'function'

export async function bloquearCambiosDeAdministradores(req: PayloadRequest): Promise<boolean> {
  const id = req.transactionID === undefined ? undefined : await req.transactionID
  if (id === undefined || id === null) return false
  const transaccion = req.payload.db.sessions?.[id]?.db
  if (!esTransaccion(transaccion)) return false
  await transaccion.execute(
    sql`select pg_advisory_xact_lock(${CLAVE_DEL_CANDADO_DE_ADMINISTRADORES})`,
  )
  return true
}
