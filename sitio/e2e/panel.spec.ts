import { expect, type Page, test } from '@playwright/test'

import { infraccionesDeAccesibilidad } from './accesibilidad'

// La interfaz de Payload (/motor) es solo el respaldo técnico del desarrollador (el equipo usa el
// panel propio en /admin), pero sin sesión sigue mostrando su pantalla de acceso. En CI la base
// tiene la carga inicial pero ninguna cuenta (la semilla no crea usuarios sin SEMILLA_ADMIN_*),
// así que /motor lleva a la creación del primer usuario. Si ya existiera una cuenta, llevaría al
// ingreso: las pruebas aceptan las dos pantallas.
const TITULO_DE_ACCESO = /^(Te damos la bienvenida|Ingresa al panel)$/
const PANTALLA_DE_ACCESO_DE_PAYLOAD = /\/motor\/(create-first-user|login)(\?.*)?$/

function campoDeContrasena(page: Page) {
  const campo = page.locator('#field-password')
  const contenedor = page.locator('.field-type.password', { has: campo })
  return { campo, boton: contenedor.getByRole('button') }
}

test.describe('Respaldo técnico (/motor): pantalla de acceso', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/motor')
    await expect(page).toHaveURL(PANTALLA_DE_ACCESO_DE_PAYLOAD)
    await expect(page.getByRole('heading', { level: 1, name: TITULO_DE_ACCESO })).toBeVisible()
  })

  test('muestra el panel de marca del estudio, en español y con el título de la marca', async ({
    page,
  }) => {
    const marca = page.getByRole('complementary', { name: 'Estudio Contable JJMM' })

    await expect(marca).toBeVisible()
    await expect(marca).toContainText('Estudio Contable JJMM')
    await expect(marca).toContainText('Mariñas & Asociados')
    await expect(
      page.getByRole('button', { name: /^(Crear|Iniciar sesión)/ }).first(),
    ).toBeVisible()
    await expect(page).toHaveTitle(/Panel JJMM/)
  })

  test('el botón «ojo» muestra y oculta la contraseña', async ({ page }) => {
    const { campo, boton } = campoDeContrasena(page)
    await campo.fill('una-clave-de-prueba')

    await expect(campo).toHaveAttribute('type', 'password')
    await expect(boton).toHaveAccessibleName('Mostrar contraseña')
    await expect(boton).toHaveAttribute('aria-pressed', 'false')

    await boton.click()
    await expect(campo).toHaveAttribute('type', 'text')
    await expect(boton).toHaveAccessibleName('Ocultar contraseña')
    await expect(boton).toHaveAttribute('aria-pressed', 'true')
    await expect(campo).toHaveValue('una-clave-de-prueba')

    await boton.click()
    await expect(campo).toHaveAttribute('type', 'password')
    await expect(boton).toHaveAttribute('aria-pressed', 'false')
  })

  test('el botón «ojo» funciona con el teclado y no envía el formulario', async ({ page }) => {
    const { campo, boton } = campoDeContrasena(page)
    const direccion = page.url()

    await boton.focus()
    await page.keyboard.press('Enter')
    await expect(campo).toHaveAttribute('type', 'text')
    await page.keyboard.press('Space')
    await expect(campo).toHaveAttribute('type', 'password')
    expect(page.url()).toBe(direccion)
  })
})

// Las imágenes de los dos paneles siguen en `public/panel/`: la redirección de /panel a /admin
// las deja fuera (`app/redirecciones-del-panel.ts`).
const ARCHIVOS_ESTATICOS = [
  ['/panel/logo-jjmm.png', 'image/png'],
  ['/panel/marca-jjmm.png', 'image/png'],
  ['/panel/sello-jjmm.png', 'image/png'],
  ['/panel/acceso-jjmm.webp', 'image/webp'],
] as const

test.describe('Paneles: archivos estáticos', () => {
  for (const [ruta, tipo] of ARCHIVOS_ESTATICOS) {
    test(`${ruta} no depende de la base de datos`, async ({ request }) => {
      const respuesta = await request.get(ruta)

      expect(respuesta.status()).toBe(200)
      expect(respuesta.headers()['content-type']).toBe(tipo)
    })
  }
})

// Panel propio (/admin). En CI no hay cuentas, así que se prueba lo que se ve sin sesión.
const RUTA_DE_INGRESO = /\/admin\/ingreso$/

test.describe('Panel propio: sin sesión', () => {
  test('/admin sin sesión lleva al ingreso', async ({ page }) => {
    await page.goto('/admin')
    await expect(page).toHaveURL(RUTA_DE_INGRESO)
    await expect(page.getByRole('heading', { level: 1, name: 'Ingresa al panel' })).toBeVisible()
  })

  test('/admin/mensajes sin sesión lleva al ingreso, aunque pida un mensaje', async ({ page }) => {
    await page.goto('/admin/mensajes?filtro=todos&mensaje=1')
    await expect(page).toHaveURL(RUTA_DE_INGRESO)
    await expect(page.getByRole('heading', { level: 1, name: 'Ingresa al panel' })).toBeVisible()
  })

  test('/admin/planes y la edición de un plan sin sesión llevan al ingreso', async ({ page }) => {
    for (const ruta of ['/admin/planes', '/admin/planes/1']) {
      await page.goto(ruta)
      await expect(page).toHaveURL(RUTA_DE_INGRESO)
      await expect(page.getByRole('heading', { level: 1, name: 'Ingresa al panel' })).toBeVisible()
    }
  })

  test('/admin/sedes, la edición y la creación de una sede sin sesión llevan al ingreso', async ({
    page,
  }) => {
    for (const ruta of ['/admin/sedes', '/admin/sedes/1', '/admin/sedes/nueva']) {
      await page.goto(ruta)
      await expect(page).toHaveURL(RUTA_DE_INGRESO)
      await expect(page.getByRole('heading', { level: 1, name: 'Ingresa al panel' })).toBeVisible()
    }
  })

  test('/admin/usuarios y /admin/cuenta sin sesión llevan al ingreso', async ({ page }) => {
    for (const ruta of ['/admin/usuarios', '/admin/cuenta']) {
      await page.goto(ruta)
      await expect(page).toHaveURL(RUTA_DE_INGRESO)
      await expect(page.getByRole('heading', { level: 1, name: 'Ingresa al panel' })).toBeVisible()
    }
  })

  test('/admin/guia sin sesión lleva al ingreso', async ({ page }) => {
    await page.goto('/admin/guia')
    await expect(page).toHaveURL(RUTA_DE_INGRESO)
    await expect(page.getByRole('heading', { level: 1, name: 'Ingresa al panel' })).toBeVisible()
  })

  test('/admin/pagina-de-inicio y su carrusel sin sesión llevan al ingreso', async ({ page }) => {
    for (const ruta of ['/admin/pagina-de-inicio', '/admin/pagina-de-inicio/portadas']) {
      await page.goto(ruta)
      await expect(page).toHaveURL(RUTA_DE_INGRESO)
      await expect(page.getByRole('heading', { level: 1, name: 'Ingresa al panel' })).toBeVisible()
    }
  })

  test('áreas, valores, clientes y filas de la tabla sin sesión llevan al ingreso', async ({
    page,
  }) => {
    const rutas = [
      '/admin/areas',
      '/admin/areas/1',
      '/admin/pagina-de-inicio/valores',
      '/admin/clientes',
      '/admin/planes/filas',
    ]
    for (const ruta of rutas) {
      await page.goto(ruta)
      await expect(page).toHaveURL(RUTA_DE_INGRESO)
      await expect(page.getByRole('heading', { level: 1, name: 'Ingresa al panel' })).toBeVisible()
    }
  })

  test('/admin/datos-del-estudio y /admin/menu-del-sitio sin sesión llevan al ingreso', async ({
    page,
  }) => {
    for (const ruta of ['/admin/datos-del-estudio', '/admin/menu-del-sitio']) {
      await page.goto(ruta)
      await expect(page).toHaveURL(RUTA_DE_INGRESO)
      await expect(page.getByRole('heading', { level: 1, name: 'Ingresa al panel' })).toBeVisible()
    }
  })

  test('el editor de una sección del inicio sin sesión lleva al ingreso', async ({ page }) => {
    await page.goto('/admin/pagina-de-inicio/seccion?seccion=abc123')
    await expect(page).toHaveURL(RUTA_DE_INGRESO)
    await expect(page.getByRole('heading', { level: 1, name: 'Ingresa al panel' })).toBeVisible()
  })

  test('las publicaciones, su edición, la nueva y las categorías sin sesión llevan al ingreso', async ({
    page,
  }) => {
    const rutas = [
      '/admin/publicaciones?filtro=borrador&q=igv&pagina=2',
      '/admin/publicaciones/nueva',
      '/admin/publicaciones/1',
      '/admin/publicaciones/categorias-y-etiquetas',
    ]
    for (const ruta of rutas) {
      await page.goto(ruta)
      await expect(page).toHaveURL(RUTA_DE_INGRESO)
      await expect(page.getByRole('heading', { level: 1, name: 'Ingresa al panel' })).toBeVisible()
    }
  })

  test('/admin/imagenes sin sesión lleva al ingreso, aunque pida una imagen', async ({ page }) => {
    await page.goto('/admin/imagenes?filtro=clientes&imagen=1')
    await expect(page).toHaveURL(RUTA_DE_INGRESO)
    await expect(page.getByRole('heading', { level: 1, name: 'Ingresa al panel' })).toBeVisible()
  })

  test('la subida de imágenes sin sesión responde 401 y no sube nada', async ({ request }) => {
    const respuesta = await request.post('/admin/imagenes/subir', {
      multipart: {
        alt: 'Prueba',
        archivo: { name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('x') },
      },
    })
    expect(respuesta.status()).toBe(401)
  })

  test('/login (la dirección del sitio anterior) lleva al ingreso del panel propio', async ({
    page,
  }) => {
    const respuesta = await page.request.get('/login', { maxRedirects: 0 })
    expect(respuesta.status()).toBe(301)
    expect(respuesta.headers().location).toMatch(/\/admin\/ingreso$/)

    await page.goto('/login')
    await expect(page).toHaveURL(RUTA_DE_INGRESO)
    await expect(page.getByRole('heading', { level: 1, name: 'Ingresa al panel' })).toBeVisible()
  })

  test('/panel (la dirección anterior del panel) lleva a /admin con una redirección temporal', async ({
    page,
  }) => {
    const inicio = await page.request.get('/panel', { maxRedirects: 0 })
    expect(inicio.status()).toBe(307)
    expect(inicio.headers().location).toMatch(/\/admin$/)

    const planes = await page.request.get('/panel/planes?pagina=2', { maxRedirects: 0 })
    expect(planes.status()).toBe(307)
    expect(planes.headers().location).toMatch(/\/admin\/planes\?pagina=2$/)

    await page.goto('/panel/planes')
    await expect(page).toHaveURL(RUTA_DE_INGRESO)
    await expect(page.getByRole('heading', { level: 1, name: 'Ingresa al panel' })).toBeVisible()
  })

  test('el ingreso no tiene infracciones de accesibilidad (WCAG 2.1 AA)', async ({ page }) => {
    expect(await infraccionesDeAccesibilidad(page, '/admin/ingreso')).toEqual([])
  })

  test('con credenciales erróneas muestra el aviso y sigue en el ingreso', async ({ page }) => {
    await page.goto('/admin/ingreso')
    await page.getByLabel('Correo').fill('nadie@ejemplo.pe')
    await page.getByLabel('Contraseña', { exact: true }).fill('clave-equivocada')
    await page.getByRole('button', { name: 'Ingresar' }).click()

    // Next agrega su propio `role="alert"` (el anunciador de rutas): se filtra por el texto.
    await expect(
      page.getByRole('alert').filter({ hasText: 'El correo o la contraseña no son correctos' }),
    ).toBeVisible()
    await expect(page).toHaveURL(RUTA_DE_INGRESO)
    await expect(page.getByLabel('Correo')).toHaveValue('nadie@ejemplo.pe')
  })

  test('el botón «ojo» muestra y oculta la contraseña', async ({ page }) => {
    await page.goto('/admin/ingreso')
    const campo = page.getByLabel('Contraseña', { exact: true })

    await page.getByRole('button', { name: 'Mostrar la contraseña' }).click()
    await expect(campo).toHaveAttribute('type', 'text')
    const ocultar = page.getByRole('button', { name: 'Ocultar la contraseña' })
    await expect(ocultar).toHaveAttribute('aria-pressed', 'true')

    await ocultar.click()
    await expect(campo).toHaveAttribute('type', 'password')
  })
})
