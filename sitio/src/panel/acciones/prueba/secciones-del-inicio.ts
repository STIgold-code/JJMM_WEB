import { aTextoEnriquecido } from '@/semilla/carga/texto-enriquecido'

import { CARRUSEL, DESCONOCIDA, NUEVA_VERSION, VERSION } from './pagina-de-inicio'

// La página de inicio como la guarda Payload (`depth: 0`), con las secciones que se editan con
// su propio formulario. Cada bloque lleva un campo que el panel no conoce (`extra`) y la
// presentación es la de la carga inicial.
export { NUEVA_VERSION, VERSION }

export const QUIENES = {
  id: 'qui2',
  blockType: 'quienes-somos',
  blockName: 'Nosotros',
  ancla: 'quienes-somos',
  titulo: 'Quiénes somos',
  bajada: null,
  extra: { conservar: true },
  cifras: [{ id: 'c1', prefijo: 'Más de', valor: 100, sufijo: null, descripcion: 'clientes' }],
  presentacion: aTextoEnriquecido(['Somos el [Estudio Contable JJMM S.A.C.].']),
}
export const PLANES = {
  id: 'pla3',
  blockType: 'planes',
  ancla: 'planes',
  titulo: 'Nuestros planes',
  bajada: 'Compara los planes.',
  encabezadoDeCaracteristicas: 'Qué incluye',
  textoDelBoton: 'Solicitar',
  notaAlPie: 'Precio de cada plan: consultar.',
  extra: 1,
}
export const CONTACTO = {
  id: 'con4',
  blockType: 'contacto',
  ancla: 'contacto',
  titulo: 'Contáctanos',
  formulario: {
    titulo: 'Escríbenos',
    texto: 'Completa tus datos.',
    textoDelBoton: 'Enviar por WhatsApp',
    opcionesDeServicio: [{ id: 'o1', texto: 'Asesoría tributaria' }],
    extraDelGrupo: 'sí',
  },
  canales: { comoLlegar: 'Cómo llegar', botonDelMapa: 'Ver mapa', fotoDelMapa: 8 },
}
export const PAGINA = {
  id: 1,
  updatedAt: VERSION,
  seo: { titulo: 'Inicio' },
  secciones: [CARRUSEL, QUIENES, PLANES, CONTACTO, DESCONOCIDA],
}

const SOBRE = { actualizadoEn: VERSION, bajada: '' }

export const FORMULARIO_DE_PLANES = {
  ...SOBRE,
  seccion: 'pla3',
  tipo: 'planes',
  titulo: 'Planes para tu empresa',
  ancla: 'planes',
  encabezadoDeCaracteristicas: 'Incluye',
  textoDelBoton: 'Consultar',
  notaAlPie: '',
}

export const FORMULARIO_DE_QUIENES = {
  ...SOBRE,
  seccion: 'qui2',
  tipo: 'quienes-somos',
  titulo: 'Quiénes somos',
  ancla: 'quienes-somos',
  cifras: [{ prefijo: '', valor: '20', sufijo: 'años', descripcion: 'de experiencia' }],
  presentacion: [
    [
      { texto: 'Somos el ', resaltado: false },
      { texto: 'Estudio Contable JJMM S.A.C.', resaltado: true },
      { texto: ', en Lima.', resaltado: false },
    ],
  ],
}

export const FORMULARIO_DE_CONTACTO = {
  ...SOBRE,
  seccion: 'con4',
  tipo: 'contacto',
  titulo: 'Contáctanos',
  ancla: 'contacto',
  formularioTitulo: 'Escríbenos hoy',
  formularioTexto: '',
  formularioBoton: 'Enviar',
  opciones: ['Asesoría legal', 'Otro servicio'],
  comoLlegar: '',
  botonDelMapa: 'Ver mapa',
  fotoDelMapa: 8,
}
