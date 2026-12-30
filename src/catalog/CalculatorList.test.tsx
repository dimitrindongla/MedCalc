import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { expect, it } from 'vitest'
import { CalculatorList } from './CalculatorList'
it('filters immediately, announces empty results and restores focus', async () => {
  const user = userEvent.setup()
  render(
    <MemoryRouter>
      <CalculatorList compact={false} favorites={false} />
    </MemoryRouter>,
  )
  const field = screen.getByRole('searchbox')
  await user.type(field, 'Glucose')
  expect(screen.getByRole('link')).toHaveAttribute('href', '/calculateurs/glycemie')
  await user.type(field, 'zzz')
  expect(screen.getByRole('status')).toHaveTextContent('Aucun résultat')
  await user.click(screen.getByRole('button', { name: 'Réinitialiser la recherche' }))
  expect(field).toHaveFocus()
  expect(screen.getAllByRole('link')).toHaveLength(6)
  await user.type(field, 'BMI{Escape}')
  expect(field).toHaveValue('')
})
