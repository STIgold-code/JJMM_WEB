import { esCelularPeruano } from '@/compartido/dominio/celular'
import { enlaceDeWhatsApp } from '@/compartido/dominio/enlaces-de-contacto'

import type { ResultadoDeGlobal } from '../aplicacion/escritura-de-globales'
import type { RepositorioDeTextosDePagina } from '../aplicacion/guardar-textos-de-pagina'
import {
  camposDelFormulario,
  type PaginaConTextos,
  type TextosDePaginaGuardados,
} from '../dominio/textos-de-pagina'
import type { TextosValidados } from '../dominio/validacion-de-textos-de-pagina'
import { estaDesactualizada } from '../dominio/version-de-global'
import { escribirDocumento } from './errores-de-payload'
import type { SesionDelPanel } from './sesion-del-panel'

const SLUGS = { guia: 'guia-de-clientes', blog: 'pagina-del-blog' } as const

type Permisos = { overrideAccess: false; user: SesionDelPanel['usuario']; depth: 0 }

const textoDe = (valor: unknown): string => (typeof valor === 'string' ? valor : '')

// Un obligatorio llega validado y con texto; `''` solo si la global nunca se guardó.
const obligatorio = (textos: TextosValidados['textos'], campo: string) => textos[campo] ?? ''

function datosDe({ pagina, textos }: TextosValidados) {
  const comunes = {
    titulo: obligatorio(textos, 'titulo'),
    introduccion: textos.introduccion ?? null,
  }
  if (pagina === 'blog')
    return { ...comunes, textoSinPublicaciones: obligatorio(textos, 'textoSinPublicaciones') }
  return {
    ...comunes,
    tituloDeAvisos: obligatorio(textos, 'tituloDeAvisos'),
    tituloDeVencimientos: obligatorio(textos, 'tituloDeVencimientos'),
    tituloDelCronograma: obligatorio(textos, 'tituloDelCronograma'),
  }
}

async function actualizar(sesion: SesionDelPanel, permisos: Permisos, textos: TextosValidados) {
  const slug = SLUGS[textos.pagina]
  const guardada = await sesion.payload.findGlobal({ slug, ...permisos })
  if (estaDesactualizada(guardada.updatedAt ?? null, textos.actualizadoEn))
    return { estado: 'desactualizada' } as const
  // Solo los campos del formulario; el grupo `seo` con lo que ya tenía.
  const data = { ...datosDe(textos), seo: { ...guardada.seo, ...textos.seo } }
  return escribirDocumento(() => sesion.payload.updateGlobal({ slug, data, ...permisos }))
}

// Adaptador de Payload de los textos de /guia y /blog: Local API con `overrideAccess: false` y el
// usuario de la sesión (las dos globales las actualiza todo el equipo: `soloEquipo`). Su hook
// invalida la caché del sitio público.
export function crearRepositorioDeTextosDePagina(sesion: SesionDelPanel) {
  const permisos: Permisos = { overrideAccess: false, user: sesion.usuario, depth: 0 }
  const repositorio: RepositorioDeTextosDePagina = {
    actualizar: async (textos): Promise<ResultadoDeGlobal> => {
      const escritura = await actualizar(sesion, permisos, textos)
      if (escritura.estado !== 'hecho') return escritura
      return { estado: 'hecho', actualizadoEn: escritura.documento.updatedAt ?? '' }
    },
  }
  return { ...repositorio, leer: (pagina: PaginaConTextos) => leer(sesion, permisos, pagina) }
}

// Lo guardado como textos del formulario y, para la vista de Google, el nombre y la descripción
// del sitio (`configuracion-del-sitio`, de lectura pública), y su WhatsApp para la vista del blog.
async function leer(
  { payload }: SesionDelPanel,
  permisos: Permisos,
  pagina: PaginaConTextos,
): Promise<TextosDePaginaGuardados> {
  const [guardada, configuracion] = await Promise.all([
    payload.findGlobal({ slug: SLUGS[pagina], ...permisos }),
    payload.findGlobal({ slug: 'configuracion-del-sitio', ...permisos }),
  ])
  const valores: Record<string, unknown> = {
    ...guardada,
    seoTitulo: guardada.seo?.titulo,
    seoDescripcion: guardada.seo?.descripcion,
  }
  return {
    pagina,
    formulario: Object.fromEntries(
      camposDelFormulario(pagina).map((c) => [c, textoDe(valores[c])]),
    ),
    actualizadoEn: guardada.updatedAt ?? null,
    google: {
      nombreDelSitio: textoDe(configuracion.marca?.nombreComercial),
      descripcionDelSitio: textoDe(configuracion.seo?.descripcion),
    },
    whatsapp: enlaceDeWhatsAppDelSitio(configuracion.contacto),
  }
}

// El mismo enlace que arma el sitio (`enlaceDeWhatsApp`); sin un celular válido, ninguno.
function enlaceDeWhatsAppDelSitio(
  contacto: { celularWhatsApp?: string | null; mensajeWhatsApp?: string | null } | undefined,
): string | null {
  const celular = textoDe(contacto?.celularWhatsApp)
  if (!esCelularPeruano(celular)) return null
  return enlaceDeWhatsApp(celular, textoDe(contacto?.mensajeWhatsApp)).href
}
