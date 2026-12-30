import { test, expect } from '@playwright/test'

test('displays the MedCalc home page', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { name: 'MedCalc', exact: true })).toBeVisible()
})
