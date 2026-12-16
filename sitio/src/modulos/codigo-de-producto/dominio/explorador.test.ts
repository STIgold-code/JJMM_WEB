import { describe, expect, it } from 'vitest'

import { vistaDelNivel } from './explorador'
import { catalogoDePrueba } from './prueba/catalogo-de-prueba'

const catalogo = catalogoDePrueba()

describe('vistaDelNivel', () => {
  it('en la raíz lista los segmentos con cuántas familias tiene cada uno', () => {
    expect(vistaDelNivel(catalogo, '')).toEqual({
      tipo: 'niveles',
      clave: '',
      titulo: 'Explora por rubro',
      conteo: '2 segmentos · 8 productos',
      ruta: [],
      hijos: [
        { clave: '43', nombre: 'Difusión de tecnologías de información', cuantos: '1 familia' },
        { clave: '50', nombre: 'Alimentos, bebidas y tabaco', cuantos: '1 familia' },
      ],
    })
  })

  it('un segmento lista sus familias con sus clases, con la ruta hasta él', () => {
    const vista = vistaDelNivel(catalogo, '50')

    expect(vista).toMatchObject({
      tipo: 'niveles',
      titulo: 'Alimentos, bebidas y tabaco',
      conteo: '1 familia',
      ruta: [{ clave: '50', nombre: 'Alimentos, bebidas y tabaco' }],
      hijos: [{ clave: '5020', nombre: 'Bebidas', cuantos: '2 clases' }],
    })
  })

  it('una familia lista sus clases con cuántos productos tiene cada una', () => {
    expect(vistaDelNivel(catalogo, '5020')).toMatchObject({
      conteo: '2 clases',
      ruta: [{ clave: '50' }, { clave: '5020' }],
      hijos: [
        { clave: '502022', cuantos: '1 producto' },
        { clave: '502023', cuantos: '5 productos' },
      ],
    })
  })

  it('una clase lista sus productos y el código de la clase', () => {
    const vista = vistaDelNivel(catalogo, '502023')

    expect(vista).toMatchObject({
      tipo: 'productos',
      titulo: 'Bebidas no alcohólicas',
      conteo: '5 productos',
      codigoDeClase: '50202300',
      ruta: [{ clave: '50' }, { clave: '5020' }, { clave: '502023' }],
    })
    expect(vista?.tipo === 'productos' ? vista.indices : []).toHaveLength(5)
  })

  it('no existe para una clave desconocida o mal formada', () => {
    expect(vistaDelNivel(catalogo, '99')).toBeNull()
    expect(vistaDelNivel(catalogo, '502')).toBeNull()
    expect(vistaDelNivel(catalogo, '50202306')).toBeNull()
  })
})
