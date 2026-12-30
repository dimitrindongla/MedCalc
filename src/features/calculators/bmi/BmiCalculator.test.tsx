import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { it, expect, vi } from 'vitest'
import { BmiCalculator } from './BmiCalculator'

it('reports both errors and focuses the first invalid field', async () => {
  const user = userEvent.setup()
  render(<BmiCalculator />)
  expect(screen.queryByRole('alert')).toBeNull()
  await user.click(screen.getByText('Calculer'))
  expect(screen.getAllByRole('alert')).toHaveLength(2)
  const weight = screen.getByLabelText('Poids (kg)')
  expect(weight).toHaveFocus()
  expect(weight).toHaveAccessibleDescription('Ce champ est obligatoire.')
  expect(screen.queryByText('Copier le résultat')).toBeNull()
})
it('copies the localized result, invalidates it on edit and resets', async () => {
  const user = userEvent.setup()
  render(<BmiCalculator />)
  const weight = screen.getByLabelText('Poids (kg)')
  const height = screen.getByLabelText('Taille (cm)')
  await user.type(weight, '70,0')
  await user.type(height, '175.0')
  expect(screen.queryByRole('status')).toBeNull()
  await user.click(screen.getByText('Calculer'))
  await user.click(screen.getByText('Copier le résultat'))
  expect(await navigator.clipboard.readText()).toBe('22,86 kg/m²')
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error())
  await user.click(screen.getByText('Copier le résultat'))
  expect(await screen.findByText(/Copie impossible/)).toBeVisible()
  await user.clear(height)
  expect(screen.queryByText('22,86')).toBeNull()
  await user.click(screen.getByText('Réinitialiser'))
  expect(weight).toHaveValue('')
  expect(weight).toHaveFocus()
})
