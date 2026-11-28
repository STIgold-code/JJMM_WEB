import { describe, expect, it } from 'vitest'

import { CIFRAS, conPresentacion, enPlanes, OPCIONES } from './cambios-de-seccion'
import type { ContenidoDelFormulario } from './formulario-de-seccion'

const QUIENES: ContenidoDelFormulario = {
  tipo: 'quienes-somos',
  cifras: [{ clave: 1, prefijo: 'Más de', valor: '100', sufijo: '', descripcion: 'clientes' }],
  presentacion: [],
}
const CONTACTO: ContenidoDelFormulario = {
  tipo: 'contacto',
  formularioTitulo: 'Escríbenos',
  formularioTexto: '',
  formularioBoton: 'Enviar',
  opciones: [
    { clave: 1, texto: 'A' },
    { clave: 2, texto: 'B' },
  ],
  comoLlegar: '',
  botonDelMapa: '',
  fotoDelMapa: null,
}

describe('cambios del contenido de una sección', () => {
  it('agrega una cifra con «Más de» y una clave nueva; la quita por su clave', () => {
    const con = CIFRAS.agregar(QUIENES)
    expect(con).toMatchObject({
      cifras: [{ clave: 1 }, { clave: 2, prefijo: 'Más de', valor: '' }],
    })
    expect(CIFRAS.quitar(1)(con)).toMatchObject({ cifras: [{ clave: 2 }] })
  })

  it('mueve y cambia opciones de «Contáctanos»', () => {
    const movidas = OPCIONES.mover(0, 1)(CONTACTO)
    expect(movidas).toMatchObject({ opciones: [{ texto: 'B' }, { texto: 'A' }] })
    expect(OPCIONES.cambiar(2, 'C')(CONTACTO)).toMatchObject({
      opciones: [{ texto: 'A' }, { texto: 'C' }],
    })
  })

  it('un cambio de otro tipo no hace nada', () => {
    expect(enPlanes({ notaAlPie: 'x' })(QUIENES)).toBe(QUIENES)
    expect(OPCIONES.agregar(QUIENES)).toBe(QUIENES)
    expect(conPresentacion([[{ texto: 'x', resaltado: false }]])(CONTACTO)).toBe(CONTACTO)
  })
})
