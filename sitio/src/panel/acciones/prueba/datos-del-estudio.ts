// Datos de prueba de «Datos del estudio»: la global guardada (`depth: 0`) y un formulario válido
// que cambia algunos datos. Los celulares son de ejemplo (9XX XXX XXX), nunca los del estudio.
export const VERSION = '2026-11-28T10:00:00.000Z'
export const NUEVA_VERSION = '2026-11-28T11:00:00.000Z'

export const CONFIGURACION = {
  id: 1,
  createdAt: VERSION,
  updatedAt: VERSION,
  marca: {
    nombreComercial: 'Estudio',
    razonSocial: 'Estudio S.A.C.',
    grupo: null,
    lema: null,
    logo: 3,
    sello: null,
    // Un campo que el panel no conoce (por ejemplo, uno nuevo del esquema): se conserva.
    campoFuturo: 'se conserva',
  },
  contacto: {
    correo: 'estudio@correo.pe',
    celularWhatsApp: '900 111 222',
    celularDeLlamadas: '911 222 333',
    mensajeWhatsApp: 'Hola',
    textoDelBotonFlotante: 'Escríbenos',
  },
  redesSociales: [{ id: 'r1', red: 'facebook', url: 'https://www.facebook.com/estudio' }],
  seo: { titulo: 'Estudio', descripcion: 'Descripción', imagen: null },
}

export const FORMULARIO = {
  actualizadoEn: VERSION,
  nombreComercial: 'Estudio Contable',
  razonSocial: 'Estudio S.A.C.',
  grupo: '',
  lema: 'Lema nuevo',
  logo: 3,
  sello: 5,
  correo: 'estudio@correo.pe',
  celularWhatsApp: '922333444',
  celularDeLlamadas: '911 222 333',
  mensajeWhatsApp: 'Hola',
  textoDelBotonFlotante: 'Escríbenos',
  redes: [
    { red: 'youtube', url: 'https://www.youtube.com/estudio' },
    { red: 'facebook', url: 'https://www.facebook.com/estudio' },
  ],
  seoTitulo: 'Estudio',
  seoDescripcion: 'Descripción',
  seoImagen: null,
}

export const MEDIOS = [
  { id: 3, mimeType: 'image/png' },
  { id: 5, mimeType: 'image/webp' },
]
