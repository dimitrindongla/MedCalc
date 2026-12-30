import { test, expect, type Page } from '@playwright/test'
import { tools, calculatorPath } from '../../src/catalog/tools'
import { keys } from '../../src/storage'

async function measure(page: Page, label: string) {
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    const issues = await page.evaluate(async () => {
      await document.fonts.ready
      const errors: string[] = []
      const root = document.documentElement
      if (root.scrollWidth > innerWidth) errors.push('document ' + root.scrollWidth)
      const controls = [
        ...document.querySelectorAll<HTMLElement>('button,a,input,select,output'),
      ].filter((el) => el.offsetWidth > 1 && el.offsetHeight > 1)
      for (const [index, el] of controls.entries()) {
        const a = el.getBoundingClientRect()
        const name = el.getAttribute('aria-label') || el.textContent || el.id
        if (
          a.left < -1 ||
          a.right > innerWidth + 1 ||
          (!(el instanceof HTMLInputElement) &&
            el.scrollWidth > el.clientWidth + 2 &&
            el.clientWidth > 0)
        )
          errors.push('overflow ' + name)
        for (const other of controls.slice(index + 1)) {
          const b = other.getBoundingClientRect()
          if (
            Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
            Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1
          )
            errors.push('overlap ' + name + ' / ' + other.outerHTML.slice(0, 75))
        }
      }
      return errors
    })
    expect.soft(issues, label + ' ' + width).toEqual([])
  }
}
for (const english of [false, true]) {
  test('responsive and local only ' + (english ? 'en' : 'fr'), async ({ page, baseURL }, info) => {
    test.setTimeout(120000)
    const dark = info.project.name === 'mobile'
    const requests: string[] = []
    page.on('request', (request) => {
      const url = new URL(request.url())
      if (
        url.origin !== baseURL ||
        url.search ||
        request.method() !== 'GET' ||
        ['xhr', 'fetch', 'ping', 'websocket'].includes(request.resourceType())
      )
        requests.push(request.url())
    })
    page.on('websocket', (ws) => requests.push(ws.url()))
    await page.addInitScript(
      ({ key, english, dark }) =>
        localStorage.setItem(key, JSON.stringify({ english, dark, historyEnabled: false })),
      { key: keys.preferences, english, dark },
    )
    for (const path of [
      '/',
      '/historique',
      '/favoris',
      '/parametres',
      '/a-propos',
      '/confidentialite',
      '/404',
    ]) {
      await page.goto(path)
      await expect(page.locator('h1')).toBeVisible()
      await measure(page, path)
      if (path === '/') {
        await page.getByRole('searchbox').fill('temp')
        await measure(page, 'search')
      }
    }
    for (const { id } of tools) {
      await page.goto(calculatorPath(id))
      const form = page.locator('article form')
      await expect(form).toBeVisible()
      await measure(page, id)
      await form.locator('button[type=submit]').click()
      await measure(page, id + ' error')
      await form.getByText(english ? 'Use example values' : /Utiliser les valeurs/).click()
      await form.locator('button[type=submit]').click()
      await expect(form.locator('output')).toBeVisible()
      await measure(page, id + ' result')
      expect(await page.evaluate((key) => localStorage.getItem(key), keys.history)).toBeNull()
    }
    expect(requests).toEqual([])
  })
}
test('keyboard, focus and locale', async ({ page }) => {
  await page.goto('/')
  const menu = page.getByRole('button', { name: 'Menu' })
  await menu.focus()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.locator('#navigation a').first()).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await expect(menu).toHaveCSS('outline-style', 'solid')
  await page.getByRole('button', { name: /Switch to English/ }).press('Space')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.getByRole('button', { name: /Passer au français/ }).press('Enter')
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
})
