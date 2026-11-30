import type { PayloadRequest } from 'payload'

import {
  leerCorreosConAccesoTecnico,
  puedeEntrarAlAdmin,
  VARIABLE_DE_ACCESO_TECNICO,
} from '../dominio/acceso-tecnico'

// `access.admin` de `usuarios`: quién entra al /admin de Payload (respaldo técnico). Solo decide
// la interfaz del /admin; los permisos de cada colección rigen igual en la API y en el panel.
// La variable se lee en cada petición, así cambiarla en Railway basta con reiniciar el servicio.
export const accesoAlAdmin = ({ req }: { req: Pick<PayloadRequest, 'user'> }): boolean =>
  puedeEntrarAlAdmin(req.user, leerCorreosConAccesoTecnico(process.env[VARIABLE_DE_ACCESO_TECNICO]))
