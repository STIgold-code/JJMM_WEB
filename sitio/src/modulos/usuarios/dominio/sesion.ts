// Sesión del equipo (la cookie de Payload, la misma en el panel y en el /admin).

// Una jornada de trabajo: el valor por defecto de Payload (dos horas) cerraba la sesión a media
// mañana. Payload lo pide en segundos y lo usa también como duración de la cookie.
export const DURACION_DE_LA_SESION_EN_SEGUNDOS = 8 * 60 * 60

// La cookie solo viaja por https cuando el sitio se sirve por https. Se deduce de la URL pública
// (`NEXT_PUBLIC_SITE_URL`): en producción es https; en desarrollo y en el CI (Playwright contra
// `pnpm start` en http://localhost:3000) es http, y una cookie `Secure` no se guardaría en todos
// los navegadores. Sin la variable (o mal escrita) en producción, se exige https.
export function cookieSoloPorHttps(
  urlDelSitio: string | undefined,
  esProduccion: boolean,
): boolean {
  const valor = urlDelSitio?.trim()
  if (!valor || !URL.canParse(valor)) return esProduccion
  return new URL(valor).protocol === 'https:'
}
