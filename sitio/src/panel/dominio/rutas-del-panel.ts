// Rutas del panel propio. El /admin de Payload queda oculto (solo el respaldo técnico del
// desarrollador): ninguna pantalla del panel ni del sitio enlaza a él.
export const RUTA_DEL_INICIO = '/panel'
export const RUTA_DE_INGRESO = '/panel/ingreso'
// Una sola pantalla con avisos, vencimientos y el cronograma de SUNAT (L4 f).
export const RUTA_DE_LA_GUIA = `${RUTA_DEL_INICIO}/guia`
// La página de inicio del sitio; sus pantallas internas (carrusel, valores) cuelgan de ella.
export const RUTA_DE_LA_PAGINA_DE_INICIO = `${RUTA_DEL_INICIO}/pagina-de-inicio`
