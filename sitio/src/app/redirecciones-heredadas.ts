import type { NextConfig } from 'next'

import { URL_DEL_PORTAL_DE_CLIENTES } from '../compartido/dominio/portal-de-clientes'

// Redirecciones 301 de las URL del sitio Laravel anterior (S1). Las importa `next.config.ts`,
// así que este archivo no usa alias (`@/`) y solo importa datos con rutas relativas.
//
// Verificadas contra producción (sigemype.com, 27/11/2026):
// - /blog/posts/<slug>, /blog/category/<slug> y /blog/tag/<slug> responden 200 y las enlaza /blog;
// - los listados paginan con ?page=N (enlaces de Laravel en /blog?page=2);
// - /login responde 200 y lo enlaza el inicio;
// - la guía del sitio anterior enlazaba guia_clientes.html, que da 404 pero puede estar indexado o guardado.
//
// La guía de clientes es información interna y se mudó al portal de clientes de SigeMype: /guia
// (la del sitio nuevo) y /guia_clientes.html llevan al ingreso del portal.

type Redireccion = Awaited<ReturnType<NonNullable<NextConfig['redirects']>>>[number]

const PERMANENTE = 301

// ?page=N → ?pagina=N. Next ancla el patrón con ^…$; solo acepta enteros positivos sin ceros
// a la izquierda, como `leerNumeroDePagina`. `missing` evita volver a aplicar la regla sobre
// su destino, porque Next conserva los parámetros de la petición original.
const conPagina = (source: string, destino: string): Redireccion => ({
  source,
  has: [{ type: 'query', key: 'page', value: '(?<pagina>[1-9]\\d*)' }],
  missing: [{ type: 'query', key: 'pagina' }],
  destination: `${destino}?pagina=:pagina`,
  statusCode: PERMANENTE,
})

const simple = (source: string, destination: string): Redireccion => ({
  source,
  destination,
  statusCode: PERMANENTE,
})

// Las reglas con página van primero: así una URL anterior paginada llega en un solo salto.
export const REDIRECCIONES_HEREDADAS: readonly Redireccion[] = [
  conPagina('/blog', '/blog'),
  conPagina('/blog/category/:slug', '/blog/categoria/:slug'),
  conPagina('/blog/tag/:slug', '/blog/etiqueta/:slug'),
  conPagina('/blog/categoria/:slug', '/blog/categoria/:slug'),
  conPagina('/blog/etiqueta/:slug', '/blog/etiqueta/:slug'),
  simple('/blog/posts/:slug', '/blog/:slug'),
  simple('/blog/category/:slug', '/blog/categoria/:slug'),
  simple('/blog/tag/:slug', '/blog/etiqueta/:slug'),
  simple('/guia', URL_DEL_PORTAL_DE_CLIENTES),
  simple('/guia_clientes.html', URL_DEL_PORTAL_DE_CLIENTES),
  // El acceso del equipo es el ingreso del panel propio (/admin). Quien guardó una de las
  // redirecciones 301 anteriores de /login (a /admin o a /panel/ingreso) también llega ahí.
  simple('/login', '/admin/ingreso'),
]
