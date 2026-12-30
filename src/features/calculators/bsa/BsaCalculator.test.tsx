import { expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BsaCalculator } from './BsaCalculator'
it('validates, calculates, copies and clears bsa', async () => {
  const user = userEvent.setup()
  render(<BsaCalculator />)
  const submit = screen.getByText('Calculer')
  await user.click(submit)
  expect(screen.getByRole('alert')).toBeVisible()
  await user.click(screen.getByText(/Utiliser les valeurs/))
  await user.click(submit)
  await user.click(screen.getByText('Copier le résultat'))
  expect(await navigator.clipboard.readText()).toBe('1,84 m²')
  await user.clear(screen.getAllByRole('textbox')[0])
  expect(screen.queryByText('Copier le résultat')).toBeNull()
  await user.click(screen.getByText('Réinitialiser'))
  expect(screen.getAllByRole('textbox')[0]).toHaveValue('')
})
