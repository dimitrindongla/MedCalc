import AxeBuilder from '@axe-core/playwright'
import { test, expect, type Page } from '@playwright/test'
import { calculatorPath, tools } from '../../src/catalog/tools'
import { keys } from '../../src/storage'

async function check(page: Page, state: string) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect
    .soft(
      violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]),
      state,
    )
    .toEqual([])
}
for (const english of [false, true]) {
  for (const dark of [false, true]) {
    const mode = (english ? 'en' : 'fr') + ' ' + (dark ? 'dark' : 'light')

    for (const tool of tools) {
      test(mode + ' ' + tool.id, async ({ page }) => {
        await page.addInitScript(
          ({ key, english, dark }) =>
            localStorage.setItem(key, JSON.stringify({ english, dark, historyEnabled: false })),
          { key: keys.preferences, english, dark },
        )
        await page.goto(calculatorPath(tool.id))
        await expect(page.locator('html')).toHaveAttribute('lang', english ? 'en' : 'fr')
        await expect(page.locator('html')).toHaveClass(dark ? 'dark' : '')
        const form = page.locator('article form')
        await expect(form).toBeVisible()
        await check(page, 'empty')
        await form.locator('[type=submit]').click()
        await expect(form.locator('[aria-invalid=true]').first()).toBeFocused()
        await expect(form.locator('[aria-invalid=true]').first()).toHaveAccessibleDescription(/.+/)
        await check(page, 'invalid')
        await form
          .getByText(english ? 'Use example values' : 'Utiliser les valeurs d’exemple')
          .click()
        await check(page, 'filled')
        await form.locator('[type=submit]').click()
        await expect(form.locator('output')).toBeVisible()
        await expect(form.locator('[aria-live=polite] output')).toBeVisible()
        await check(page, 'result')
      })
    }
    test(mode + ' pages', async ({ page }) => {
      test.setTimeout(90000)
      await page.addInitScript(
        ({ key, english, dark }) =>
          localStorage.setItem(key, JSON.stringify({ english, dark, historyEnabled: false })),
        { key: keys.preferences, english, dark },
      )
      for (const path of [
        '/',
        '/favoris',
        '/historique',
        '/parametres',
        '/confidentialite',
        '/a-propos',
        '/404',
      ]) {
        await page.goto(path)
        await expect(page.locator('h1')).toBeVisible()
        await check(page, path)
        if (path === '/') {
          await page.getByRole('searchbox').fill('temp')
          await check(page, 'search')
          await page.getByRole('button', { name: 'Menu' }).click()
          await check(page, 'menu')
        }
        if (path === '/historique') {
          await page.getByRole('switch').check()
          await check(page, 'enabled')
        }
      }
    })
  }
}
