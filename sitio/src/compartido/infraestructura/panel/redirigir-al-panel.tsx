import { redirect } from 'next/navigation'

// Vista `unauthorized` del /admin de Payload. Payload lleva ahí a quien tiene sesión pero no
// puede entrar al /admin (`access.admin` de `usuarios`): el /admin es solo el respaldo técnico
// del desarrollador, así que la cuenta vuelve a su panel en vez de ver la pantalla de Payload.
export const RUTA_DEL_PANEL_PROPIO = '/panel'

export function RedirigirAlPanel(): never {
  redirect(RUTA_DEL_PANEL_PROPIO)
}
