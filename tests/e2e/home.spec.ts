import { test, expect } from '@playwright/test'
test('catalogue and calculator navigation', async ({ page }) => {
  await page.goto('/')
  for (const id of [
    'imc',
    'surface-corporelle',
    'glycemie',
    'temperature',
    'unites',
    'pression-moyenne',
  ]) {
    await page.locator('a[href="/calculateurs/' + id + '"]').click()
    await expect(page.locator('article h2')).toBeVisible()
    if (id === 'temperature')
      await expect(page.getByText('Le résultat apparaîtra ici.')).toBeVisible()
    await page.getByRole('link', { name: 'MedCalc' }).click()
  }
  await expect(page.getByRole('heading', { name: 'Vos outils de calcul' })).toBeVisible()
})
test('menu and persistent preferences', async ({ page }) => {
  await page.goto('/')
  const menu = page.getByRole('button', { name: 'Menu' })
  await menu.click()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await menu.click()
  await page.getByRole('navigation', { name: 'Menu' }).getByText('Historique').click()
  await expect(page.getByRole('heading', { name: 'Historique' })).toBeVisible()
  await page.getByRole('button', { name: 'Mode sombre' }).click()
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveClass('dark')
  await expect(page.getByRole('heading', { name: 'History' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('bilingual search, reset and navigation in dark mode', async ({ page }) => {
  await page.goto('/catalogue')
  const search = page.getByRole('searchbox')
  const cards = page.locator('main a[href^="/calculateurs/"]')
  await expect(cards).toHaveCount(6)
  await search.fill('Bmi')
  await expect(cards).toHaveText([/IMC/])
  await search.fill('zzzzz')
  await expect(page.getByRole('status')).toHaveText('Aucun résultat')
  await page.getByRole('button', { name: 'Réinitialiser la recherche' }).click()
  await expect(search).toBeFocused()
  await expect(cards).toHaveCount(6)
  await page.getByRole('button', { name: 'Mode sombre' }).click()
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await search.fill('PRESSION ARTERIELLE')
  await expect(cards).toHaveText([/Mean arterial pressure/])
  await cards.click()
  await expect(page).toHaveURL(/calculateurs\/pression-moyenne$/)
  await expect(page.locator('article h2')).toHaveText('Mean arterial pressure')
})
