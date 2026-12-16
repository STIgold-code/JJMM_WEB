import { describe, expect, it } from 'vitest'

import { catalogoDePrueba } from '../dominio/prueba/catalogo-de-prueba'
import { crearDescribirCatalogo } from './describir-catalogo'
import { crearExplorarCatalogo } from './explorar-catalogo'

const repositorio = { obtener: async () => catalogoDePrueba() }
const explorar = crearExplorarCatalogo(repositorio)

describe('explorarCatalogo', () => {
  it('una familia lista sus clases', async () => {
    const vista = await explorar('5020', 25)

    expect(vista).toMatchObject({ tipo: 'niveles', titulo: 'Bebidas', conteo: '2 clases' })
  })

  it('una clase arma las filas de sus productos, de 25 en 25', async () => {
    const vista = await explorar('502023', 25)

    expect(vista?.tipo).toBe('productos')
    if (vista?.tipo !== 'productos') return
    expect(vista.filas.map(({ codigo }) => codigo)).toEqual([
      '50202301',
      '50202302',
      '50202303',
      '50202306',
      '50202310',
    ])
    expect(vista.filas[0]?.tramos).toEqual([{ texto: 'Agua', resaltado: false }])
    expect(vista.codigoDeClase).toBe('50202300')
    expect(vista.siguiente).toBeNull()
  })

  it('una clave inexistente no tiene vista', async () => {
    expect(await explorar('99', 25)).toBeNull()
  })
})

describe('describirCatalogo', () => {
  it('da la línea de fuente con las cifras y el ejemplo 50202306', async () => {
    const descripcion = await crearDescribirCatalogo(repositorio)()

    expect(descripcion.fuente).toBe(
      'Fuente: catálogo UNSPSC versión 14, el estándar que SUNAT usa como código de producto ' +
        '(Catálogo N.° 25). 8 productos en 3 clases, 2 familias y 2 segmentos.',
    )
    expect(descripcion.ejemplo.map(({ par }) => par)).toEqual(['50', '20', '23', '06'])
    expect(descripcion.ejemplo.at(-1)?.nombre).toBe('Refrescos')
  })
})
