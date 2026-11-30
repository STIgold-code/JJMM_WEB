import { describe, expect, it } from 'vitest'

import { esPantallaDeAcceso } from './pantallas-de-acceso'

const RUTAS = {
  login: '/login',
  createFirstUser: '/create-first-user',
  forgot: '/forgot',
  reset: '/reset',
  logout: '/logout',
  inactivity: '/logout-inactivity',
  unauthorized: '/unauthorized',
  account: '/account',
}

describe('esPantallaDeAcceso', () => {
  it.each([
    '/motor/login',
    '/motor/create-first-user',
    '/motor/forgot',
    '/motor/reset/un-token',
    '/motor/logout',
    '/motor/logout-inactivity',
    '/motor/unauthorized',
    '/motor/usuarios/verify/un-token',
  ])('reconoce %s como pantalla de acceso', (ruta) => {
    expect(esPantallaDeAcceso(ruta, '/motor', RUTAS)).toBe(true)
  })

  it.each([
    '/motor',
    '/motor/account',
    '/motor/collections/sedes',
    '/motor/globals/pagina-de-inicio',
    '/motor/login-extra',
  ])('no confunde %s con una pantalla de acceso', (ruta) => {
    expect(esPantallaDeAcceso(ruta, '/motor', RUTAS)).toBe(false)
  })

  it('respeta una ruta del panel distinta de /motor', () => {
    expect(esPantallaDeAcceso('/otra/login', '/otra', RUTAS)).toBe(true)
    expect(esPantallaDeAcceso('/motor/login', '/otra', RUTAS)).toBe(false)
  })
})
