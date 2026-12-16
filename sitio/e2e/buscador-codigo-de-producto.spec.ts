import { expect, test } from '@playwright/test'

import { infraccionesDeAccesibilidad } from './accesibilidad'

const RUTA = '/blog/herramientas/codigo-de-producto-sunat'

// El catálogo vive en el repositorio; el WhatsApp sale de la carga inicial (`pnpm semilla`).
test.describe('Buscador del código de producto SUNAT', () => {
  test('sin búsqueda muestra el explorador con los 56 segmentos y su canonical', async ({
    page,
  }) => {
    const respuesta = await page.goto(RUTA)

    expect(respuesta?.status()).toBe(200)
    await expect(
      page.getByRole('heading', { level: 1, name: 'Encuentra el código de producto SUNAT' }),
    ).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Explora por rubro' })).toBeVisible()
    // El conteo del explorador; la línea de fuente también nombra los 56 segmentos.
    await expect(page.getByText(/^56 segmentos · /)).toBeVisible()
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      new RegExp(`${RUTA}$`),
    )
  })

  test('busca sin JavaScript con el formulario y no indexa la búsqueda', async ({ browser }) => {
    const contexto = await browser.newContext({ javaScriptEnabled: false })
    const page = await contexto.newPage()
    await page.goto(RUTA)
    await page.getByRole('searchbox', { name: 'Nombre del producto o código' }).fill('refresco')
    await page.keyboard.press('Enter')

    await expect(page).toHaveURL(/\?q=refresco$/)
    await expect(page.getByText('50202306').first()).toBeVisible()
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    await contexto.close()
  })

  test('al escribir actualiza los resultados y la URL', async ({ page }) => {
    await page.goto(RUTA)
    await page.getByRole('searchbox', { name: 'Nombre del producto o código' }).fill('refrescos')

    await expect(page).toHaveURL(/\?q=refrescos$/)
    await expect(page.getByRole('status').filter({ hasText: 'resultado' })).toHaveText(
      /para refrescos\./,
    )
  })

  test('copia el código y lo avisa', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto(`${RUTA}?q=50202306`)
    await page.getByRole('button', { name: 'Copiar el código 50202306' }).click()

    await expect(page.getByText('Código 50202306 copiado')).toBeVisible()
  })

  test('cada nivel tiene su página con título propio; una clave inexistente da 404', async ({
    page,
  }) => {
    await page.goto(`${RUTA}/502023`)
    await expect(page).toHaveTitle(/^502023 · Bebidas no alcohólicas/)
    await expect(page.getByRole('heading', { name: 'Bebidas no alcohólicas' })).toBeVisible()

    const respuesta = await page.goto(`${RUTA}/999`)
    expect(respuesta?.status()).toBe(404)
  })

  test('no tiene infracciones de accesibilidad WCAG 2.1 AA', async ({ page }) => {
    expect(await infraccionesDeAccesibilidad(page, RUTA)).toEqual([])
    expect(await infraccionesDeAccesibilidad(page, `${RUTA}?q=agua`)).toEqual([])
    expect(await infraccionesDeAccesibilidad(page, `${RUTA}/502023`)).toEqual([])
  })
})
