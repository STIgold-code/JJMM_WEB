import {
  APIError,
  type CollectionBeforeChangeHook,
  type CollectionBeforeDeleteHook,
  type PayloadRequest,
  type RequestContext,
} from 'payload'

import {
  type CambioDeCuenta,
  motivoParaQuitarAlUltimo,
  quitaUnAdministrador,
} from '../dominio/reglas-de-administradores'
import { bloquearCambiosDeAdministradores } from './bloqueo-de-administradores-payload'

// Hooks de `usuarios`: el último administrador no se elimina ni pasa a editor, lo pida quien lo
// pida y por donde lo pida (panel, /motor, API REST o GraphQL). Todo corre en la petición de la
// operación (`req`), así cuenta dentro de su transacción y, si rechaza, nada se escribe.
//
// Simultaneidad:
// - Entre peticiones: el candado de `bloquearCambiosDeAdministradores` las hace una tras otra.
// - Dentro de una misma petición (borrado masivo del /motor, que Payload hace en paralelo con
//   una sola transacción): cada cuenta se anota en `context` antes de contar, y cada conteo
//   descuenta las anotadas. Así dos borrados en paralelo nunca se aprueban viéndose uno al otro;
//   a lo sumo se rechazan los dos y hay que repetir uno.
const SLUG = 'usuarios'
const CLAVE_DE_CONTEXTO = 'usuariosQueDejanDeSerAdministradores'

// Error 400 con la forma de un `ValidationError` (`data.errors` con su campo), así el /motor lo
// muestra en el rol y el panel lo traduce con su propio texto, pero con el mensaje en español.
export class UltimoAdministradorError extends APIError {
  constructor(mensaje: string) {
    super(mensaje, 400, { errors: [{ path: 'rol', message: mensaje }] }, true)
    this.name = 'UltimoAdministradorError'
  }
}

type Id = number | string

const esId = (valor: unknown): valor is Id => typeof valor === 'number' || typeof valor === 'string'

function anotar(context: RequestContext, id: Id): Id[] {
  const anotadas = context[CLAVE_DE_CONTEXTO]
  const ids = [...(Array.isArray(anotadas) ? anotadas.filter(esId) : []), id]
  context[CLAVE_DE_CONTEXTO] = ids
  return ids
}

async function exigirOtroAdministrador(
  req: PayloadRequest,
  context: RequestContext,
  { id, ...cambio }: Omit<CambioDeCuenta, 'otrosAdministradores'> & { id: Id },
): Promise<void> {
  if (!quitaUnAdministrador(cambio)) return
  const excluidas = anotar(context, id)
  await bloquearCambiosDeAdministradores(req)
  const { totalDocs } = await req.payload.count({
    collection: SLUG,
    where: { and: [{ rol: { equals: 'administrador' } }, { id: { not_in: excluidas } }] },
    overrideAccess: true,
    req,
  })
  const motivo = motivoParaQuitarAlUltimo({ ...cambio, otrosAdministradores: totalDocs })
  if (motivo) throw new UltimoAdministradorError(motivo)
}

const rolDe = (valor: unknown): string | undefined =>
  typeof valor === 'string' ? valor : undefined

export const protegerAlUltimoAdministradorAlCambiar: CollectionBeforeChangeHook = async ({
  context,
  data,
  operation,
  originalDoc,
  req,
}) => {
  if (operation !== 'update' || !originalDoc) return data
  await exigirOtroAdministrador(req, context, {
    id: originalDoc.id,
    rolAntes: rolDe(originalDoc.rol),
    rolDespues: rolDe(data.rol),
  })
  return data
}

export const protegerAlUltimoAdministradorAlEliminar: CollectionBeforeDeleteHook = async ({
  context,
  id,
  req,
}) => {
  const cuenta = await req.payload.findByID({
    collection: SLUG,
    id,
    depth: 0,
    overrideAccess: true,
    disableErrors: true,
    req,
  })
  if (!cuenta) return
  await exigirOtroAdministrador(req, context, { id, rolAntes: cuenta.rol, rolDespues: null })
}
