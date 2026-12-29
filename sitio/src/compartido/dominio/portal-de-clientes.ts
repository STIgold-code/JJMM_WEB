// Ingreso del portal de clientes de SigeMype. Ahí vive la guía de clientes (avisos, vencimientos y
// cronograma de SUNAT), que es información interna y dejó de publicarse en este sitio. Lo usan el
// ítem «Portal de clientes» del menú (semilla) y las redirecciones de /guia. Solo datos, sin
// importaciones: lo carga `next.config.ts` a través de `app/redirecciones-heredadas.ts`.
export const URL_DEL_PORTAL_DE_CLIENTES =
  'https://s-v-c-sunat-frontend-production.up.railway.app/portal/login'
