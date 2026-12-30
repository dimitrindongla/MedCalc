import { test, expect } from '@playwright/test'
import { keys } from '../../src/storage'

test('favorites survive reload and can be removed', async ({ page }) => {
  await page.goto('/calculateurs/imc')
  await page.getByRole('button', { name: 'Favori', exact: true }).click()
  await page.goto('/favoris')
  await page.reload()
  await page.locator('main a[href="/calculateurs/imc"]').click()
  await expect(page.getByRole('button', { name: 'Favori', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.goto('/favoris')
  await page.getByRole('button', { name: /Retirer des favoris/ }).click()
  await page.reload()
  await expect(page.getByText('Aucun calculateur favori.')).toBeVisible()
})

test('explicit consent, result-only persistence and deletion on opt-out', async ({ page }) => {
  const history = () => page.evaluate((key) => localStorage.getItem(key), keys.history)
  async function calculate() {
    await page.getByText(/Utiliser les valeurs/).click()
    await page.getByText('Calculer', { exact: true }).click()
    await expect(page.locator('output')).toBeVisible()
  }
  await page.goto('/calculateurs/imc')
  await calculate()
  expect(await history()).toBeNull()
  await page.goto('/parametres')
  await expect(page.getByRole('heading', { name: 'Préférences' })).toBeVisible()
  await page.locator('main a[href="/historique"]').click()
  await page.getByRole('switch').check()
  await page.reload()
  await expect(page.getByRole('switch')).toBeChecked()
  for (const id of [
    'imc',
    'surface-corporelle',
    'temperature',
    'unites',
    'glycemie',
    'pression-moyenne',
  ]) {
    await page.goto('/calculateurs/' + id)
    const before = await history()
    await page.getByText('Calculer', { exact: true }).click()
    await expect(page.getByRole('alert')).toHaveCount(id === 'imc' ? 2 : 1)
    expect(await history()).toBe(before)
    await calculate()
  }
  const rows = JSON.parse((await history())!)
  expect(rows).toHaveLength(6)
  for (const row of rows)
    expect(Object.keys(row).sort()).toEqual(['calculatorId', 'date', 'id', 'unit', 'value'])
  await page.goto('/historique')
  await page.reload()
  await expect(page.locator('main li')).toHaveCount(6)
  await page.getByRole('switch').uncheck()
  expect(await history()).toBeNull()
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await page.reload()
  await expect(page.getByRole('switch')).not.toBeChecked()
  await expect(page.getByText('History is off.')).toBeVisible()
  await page.goto('/calculateurs/imc')
  await page.getByText('Use example values').click()
  await page.getByText('Calculate', { exact: true }).click()
  expect(await history()).toBeNull()
})
