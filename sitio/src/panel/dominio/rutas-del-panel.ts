// Rutas del panel propio, la única entrada del equipo (/admin). La interfaz de Payload queda en
// /motor como respaldo técnico del desarrollador: ninguna pantalla del panel ni del sitio enlaza
// a ella. La dirección anterior del panel (/panel) redirige aquí (`app/redirecciones-del-panel.ts`).
export const RUTA_DEL_INICIO = '/admin'
export const RUTA_DE_INGRESO = `${RUTA_DEL_INICIO}/ingreso`
// Una sola pantalla con avisos, vencimientos y el cronograma de SUNAT (L4 f).
export const RUTA_DE_LA_GUIA = `${RUTA_DEL_INICIO}/guia`
// La página de inicio del sitio; sus pantallas internas (carrusel, valores) cuelgan de ella.
export const RUTA_DE_LA_PAGINA_DE_INICIO = `${RUTA_DEL_INICIO}/pagina-de-inicio`
