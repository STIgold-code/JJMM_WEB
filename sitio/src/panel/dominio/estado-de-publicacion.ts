// Estado de una publicación con borradores de Payload. La fila principal es lo que ve el público
// (`_status` publicado o borrador); la última versión es lo que edita el panel. Si la principal
// está publicada y la última versión es un borrador, el sitio muestra lo publicado y hay cambios
// guardados que aún no se ven.
export type EstadoDePublicacion = 'borrador' | 'publicada' | 'publicada-con-cambios'

type Estado = 'draft' | 'published' | null | undefined

export function estadoDePublicacion(principal: Estado, ultimaVersion: Estado): EstadoDePublicacion {
  if (principal !== 'published') return 'borrador'
  return ultimaVersion === 'draft' ? 'publicada-con-cambios' : 'publicada'
}

export const estaPublicada = (estado: EstadoDePublicacion): boolean => estado !== 'borrador'

export type TonoDeEstado = 'en-curso' | 'listo' | 'pendiente'

interface TextosDelEstado {
  insignia: string
  tono: TonoDeEstado
  explicacion: string
}

// Colores con significado fijo (S2): un borrador está en curso; lo publicado, listo; lo publicado
// con cambios sin publicar, pendiente.
export const TEXTOS_DEL_ESTADO: Readonly<Record<EstadoDePublicacion, TextosDelEstado>> = {
  borrador: {
    insignia: 'Borrador',
    tono: 'en-curso',
    explicacion: 'Solo la ve el equipo. Se muestra en el blog cuando pulsas «Publicar».',
  },
  publicada: {
    insignia: 'Publicada',
    tono: 'listo',
    explicacion:
      'Se ve en el blog. Lo que guardes como borrador no cambia lo publicado hasta que pulses «Publicar cambios».',
  },
  'publicada-con-cambios': {
    insignia: 'Publicada, con cambios en borrador',
    tono: 'pendiente',
    explicacion:
      'El blog muestra la versión publicada. Tus cambios guardados como borrador aún no se ven.',
  },
}
