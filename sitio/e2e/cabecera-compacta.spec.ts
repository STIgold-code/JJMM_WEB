import { expect, test } from '@playwright/test'

// La cabecera compacta mide menos y, como es `sticky`, acorta el documento. En una página cuyo
// desplazamiento máximo apenas supera el umbral, eso la devolvía a su tamaño, volvía a
// compactarla y no terminaba nunca (error #185 de React en el navegador del visitante).
test.describe('Cabecera compacta', () => {
  test('no oscila en una página que apenas supera el umbral de desplazamiento', async ({
    page,
  }) => {
    const errores: string[] = []
    page.on('pageerror', (error) => errores.push(error.message))
    await page.goto('/guia')
    const ancho = page.viewportSize()?.width ?? 1280
    const alto = await page.evaluate(() => document.documentElement.scrollHeight)

    // Desplazamiento máximo de 62 a 76 px: la franja donde la cabecera entraba en bucle.
    for (const sobrante of [62, 66, 70, 74]) {
      await page.setViewportSize({ width: ancho, height: alto - sobrante })
      await page.goto('/guia')
      await page.evaluate(() => {
        const ventana = window as unknown as { cambiosDeCabecera: number }
        ventana.cambiosDeCabecera = 0
        const cabecera = document.querySelector('header')
        if (!cabecera) return
        new MutationObserver((lista) => {
          ventana.cambiosDeCabecera += lista.length
        }).observe(cabecera, { attributes: true, attributeFilter: ['class'] })
      })
      await page.keyboard.press('End')
      await page.waitForTimeout(1500)

      const cambios = await page.evaluate(
        () => (window as unknown as { cambiosDeCabecera: number }).cambiosDeCabecera,
      )
      expect(cambios, `con ${sobrante} px de desplazamiento máximo`).toBeLessThanOrEqual(2)
    }
    expect(errores).toEqual([])
  })
})
