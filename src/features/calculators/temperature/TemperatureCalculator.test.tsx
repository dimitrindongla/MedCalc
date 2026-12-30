import { expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TemperatureCalculator } from './TemperatureCalculator'
it('validates, calculates, copies and clears temperature', async () => {
  const user = userEvent.setup()
  render(<TemperatureCalculator />)
  const submit = screen.getByText('Calculer')
  await user.click(submit)
  expect(screen.getByRole('alert')).toBeVisible()
  await user.click(screen.getByText(/Utiliser les valeurs/))
  await user.click(submit)
  await user.click(screen.getByText('Copier le résultat'))
  expect(await navigator.clipboard.readText()).toBe('98,60 °F')
  await user.click(screen.getByRole('button', { name: 'Inverser les unités' }))
  expect(screen.queryByText('Copier le résultat')).toBeNull()
  await user.click(screen.getByText('Réinitialiser'))
  expect(screen.getAllByRole('textbox')[0]).toHaveValue('')
})
