import { redirect } from 'next/navigation'

// Vista `unauthorized` de la interfaz de Payload (/motor). Payload lleva ahí a quien tiene sesión
// pero no puede entrar a /motor (`access.admin` de `usuarios`): es solo el respaldo técnico del
// desarrollador, así que la cuenta vuelve a su panel (/admin) en vez de ver la pantalla de Payload.
export const RUTA_DEL_PANEL_PROPIO = '/admin'

export function RedirigirAlPanel(): never {
  redirect(RUTA_DEL_PANEL_PROPIO)
}
