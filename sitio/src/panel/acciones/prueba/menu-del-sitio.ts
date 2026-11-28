// Datos de prueba de «Menú del sitio»: la global guardada (`depth: 0`), la página de inicio con sus
// anclas y un formulario válido que reordena, edita y agrega ítems.
export const VERSION = '2026-11-28T10:00:00.000Z'
export const NUEVA_VERSION = '2026-11-28T11:00:00.000Z'

export const PLANES = {
  id: 'a1',
  etiqueta: 'Planes',
  tipo: 'seccion',
  destino: '#planes',
  abrirEnNuevaPestana: false,
  imagen: null,
  // Un campo que el panel no conoce: se conserva en su fila.
  campoFuturo: 'se conserva',
}
export const SIGEFACT = {
  id: 'a2',
  etiqueta: 'SIGEFact',
  tipo: 'externa',
  destino: 'https://sigefact.pse.pe/',
  abrirEnNuevaPestana: true,
  imagen: 4,
}

export const NAVEGACION = { id: 1, updatedAt: VERSION, items: [PLANES, SIGEFACT] }

export const PAGINA_DE_INICIO = {
  updatedAt: VERSION,
  secciones: [
    { id: 's0', blockType: 'carrusel-de-portadas', portadas: [] },
    { id: 's1', blockType: 'planes', ancla: 'planes', titulo: 'Nuestros planes' },
    { id: 's2', blockType: 'contacto', ancla: 'contacto', titulo: 'Contáctanos' },
  ],
}

const item = (campos: object) => ({
  id: null,
  etiqueta: 'Contacto',
  tipo: 'seccion',
  destino: '#contacto',
  nuevaPestana: false,
  imagen: null,
  ...campos,
})

export const FORMULARIO = {
  actualizadoEn: VERSION,
  items: [
    item({
      id: 'a2',
      etiqueta: 'SIGEFact',
      tipo: 'externa',
      destino: SIGEFACT.destino,
      nuevaPestana: true,
      imagen: 4,
    }),
    item({ id: 'a1', etiqueta: 'Nuestros planes', destino: '#planes' }),
    item({}),
  ],
}

export const conItems = (...items: object[]) => ({ actualizadoEn: VERSION, items: items.map(item) })

export const MEDIOS = [{ id: 4, mimeType: 'image/png' }]
