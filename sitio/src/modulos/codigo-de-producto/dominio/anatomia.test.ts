import { describe, expect, it } from 'vitest'

import { anatomiaDelCodigo, codigoDeClase } from './anatomia'
import { catalogoDePrueba } from './prueba/catalogo-de-prueba'

const catalogo = catalogoDePrueba()

describe('anatomiaDelCodigo', () => {
  it('parte el código en segmento, familia, clase y producto, cada uno con su nombre', () => {
    const partes = anatomiaDelCodigo(catalogo, { codigo: '50202306', nombre: 'Refrescos' })

    expect(partes).toEqual([
      {
        clave: '50',
        anteriores: '',
        par: '50',
        rotulo: 'Segmento',
        nombre: 'Alimentos, bebidas y tabaco',
        esNivel: true,
      },
      {
        clave: '5020',
        anteriores: '50',
        par: '20',
        rotulo: 'Familia',
        nombre: 'Bebidas',
        esNivel: true,
      },
      {
        clave: '502023',
        anteriores: '5020',
        par: '23',
        rotulo: 'Clase',
        nombre: 'Bebidas no alcohólicas',
        esNivel: true,
      },
      {
        clave: '50202306',
        anteriores: '502023',
        par: '06',
        rotulo: 'Producto',
        nombre: 'Refrescos',
        esNivel: false,
      },
    ])
  })
})

describe('codigoDeClase', () => {
  it('es la clase del producto completada con ceros', () => {
    expect(codigoDeClase('50202306')).toBe('50202300')
  })
})
