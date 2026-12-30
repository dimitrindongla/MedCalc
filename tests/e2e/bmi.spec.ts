import { test, expect } from '@playwright/test'
test('BMI validation, localization and reset', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: /IMC/ }).click()
  const weight = page.locator('#weightKg')
  const height = page.locator('#heightCm')
  const output = page.locator('output')
  await page.getByRole('button', { name: 'Calculer' }).click()
  await expect(weight).toBeFocused()
  await expect(page.getByRole('alert')).toHaveCount(2)
  for (const [kg, cm, result] of [
    ['70,0', '175', '22,86'],
    ['80', '180.0', '24,69'],
    ['65', '170', '22,49'],
  ]) {
    await weight.fill(kg)
    await expect(output).toHaveCount(0)
    await height.fill(cm)
    await height.press('Enter')
    await expect(output).toHaveText(result + ' kg/m²')
  }
  await page.getByRole('button', { name: 'Mode sombre' }).click()
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await expect(output).toHaveText('22.49 kg/m²')
  await expect(page.getByRole('button', { name: 'Copy result' })).toBeVisible()
  await expect(page.locator('html')).toHaveClass('dark')
  await expect(page.getByRole('link', { name: /CDC/ })).toHaveAttribute(
    'href',
    'https://www.cdc.gov/bmi/about/',
  )
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: 'Reset' }).click()
  await expect(weight).toHaveValue('')
  await expect(page.getByText('Your result will appear here.')).toBeVisible()
  await expect(height).toHaveValue('')
  await expect(output).toHaveCount(0)
  await page.getByRole('button', { name: 'Use example values' }).click()
  await expect(weight).toHaveValue('70')
  await expect(height).toHaveValue('175')
  await page.getByRole('button', { name: 'Calculate' }).click()
  await expect(output).toHaveText('22.86 kg/m²')
})
