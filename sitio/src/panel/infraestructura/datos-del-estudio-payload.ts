import type { ConfiguracionDelSitio } from '@/payload-types'

import type { ResultadoDeGlobal } from '../aplicacion/escritura-de-globales'
import type { RepositorioDeEscrituraDelEstudio } from '../aplicacion/guardar-datos-del-estudio'
import type { EstudioGuardado } from '../dominio/formulario-del-estudio'
import type { DatosDelEstudioValidados } from '../dominio/validacion-de-datos-del-estudio'
import { estaDesactualizada } from '../dominio/version-de-global'
import { aImagenElegida } from './bloque-de-carrusel-payload'
import { escribirDocumento } from './errores-de-payload'
import { imagenesExistentes } from './imagenes-existentes-payload'
import type { SesionDeAdministrador } from './sesion-del-panel'

const SLUG = 'configuracion-del-sitio'

// Una global que nunca se guardó llega sin sus grupos: el formulario empieza vacío.
type ConfiguracionLeida = Partial<ConfiguracionDelSitio>

export interface DatosDeLaPantallaDelEstudio {
  guardado: EstudioGuardado
  actualizadoEn: string | null
}

const texto = (valor: string | null | undefined): string => valor ?? ''

type Grupo<G extends 'marca' | 'contacto' | 'seo'> = Partial<ConfiguracionDelSitio[G]>

const deLaMarca = (marca: Grupo<'marca'> = {}) => ({
  nombreComercial: texto(marca.nombreComercial),
  razonSocial: texto(marca.razonSocial),
  grupo: texto(marca.grupo),
  lema: texto(marca.lema),
  logo: aImagenElegida(marca.logo),
  sello: aImagenElegida(marca.sello),
})

const delContacto = (contacto: Grupo<'contacto'> = {}) => ({
  correo: texto(contacto.correo),
  celularWhatsApp: texto(contacto.celularWhatsApp),
  celularDeLlamadas: texto(contacto.celularDeLlamadas),
  mensajeWhatsApp: texto(contacto.mensajeWhatsApp),
  textoDelBotonFlotante: texto(contacto.textoDelBotonFlotante),
})

const delSeo = (seo: Grupo<'seo'> = {}) => ({
  seoTitulo: texto(seo.titulo),
  seoDescripcion: texto(seo.descripcion),
  seoImagen: aImagenElegida(seo.imagen),
})

const aEstudioGuardado = (configuracion: ConfiguracionLeida): EstudioGuardado => ({
  ...deLaMarca(configuracion.marca),
  ...delContacto(configuracion.contacto),
  ...delSeo(configuracion.seo),
  redes: (configuracion.redesSociales ?? []).map(({ red, url }) => ({ red, url })),
})

// Lo guardado (`depth: 0`: las imágenes como ids) con lo del formulario encima. Los grupos se
// escriben con todo lo que ya tenían, así un campo que esta pantalla no conoce no se pierde. Las
// redes se escriben nuevas: son solo red y dirección, y nada apunta a sus filas.
function datosAEscribir(guardada: ConfiguracionLeida, datos: DatosDelEstudioValidados) {
  return {
    marca: { ...guardada.marca, ...datos.marca },
    contacto: { ...guardada.contacto, ...datos.contacto },
    redesSociales: datos.redes,
    seo: { ...guardada.seo, ...datos.seo },
  }
}

// Adaptador de Payload de «Datos del estudio». Solo acepta la sesión del administrador (la que da
// `exigirAdministrador`) y escribe con sus permisos (`overrideAccess: false`): la global también
// lo exige (`soloAdministradores`). El hook de la global invalida la caché del sitio público.
export function crearRepositorioDelEstudio(sesion: SesionDeAdministrador) {
  const { payload, usuario } = sesion
  const permisos = { overrideAccess: false, user: usuario } as const
  const actualizar = async (datos: DatosDelEstudioValidados): Promise<ResultadoDeGlobal> => {
    const guardada = await payload.findGlobal({ slug: SLUG, depth: 0, ...permisos })
    if (estaDesactualizada(guardada.updatedAt ?? null, datos.actualizadoEn))
      return { estado: 'desactualizada' }
    const data = datosAEscribir(guardada, datos)
    const escritura = await escribirDocumento(() =>
      payload.updateGlobal({ slug: SLUG, data, depth: 0, ...permisos }),
    )
    if (escritura.estado !== 'hecho') return escritura
    return { estado: 'hecho', actualizadoEn: escritura.documento.updatedAt ?? '' }
  }
  const repositorio: RepositorioDeEscrituraDelEstudio = {
    imagenesExistentes: (ids) => imagenesExistentes(payload, permisos, ids),
    actualizar,
  }
  return {
    ...repositorio,
    // `depth: 1` trae las imágenes para sus miniaturas.
    leer: async (): Promise<DatosDeLaPantallaDelEstudio> => {
      const configuracion = await payload.findGlobal({ slug: SLUG, depth: 1, ...permisos })
      return {
        guardado: aEstudioGuardado(configuracion),
        actualizadoEn: configuracion.updatedAt ?? null,
      }
    },
  }
}
