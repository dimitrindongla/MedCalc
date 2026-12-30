import { afterEach, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import App from './App'
afterEach(() => {
  localStorage.clear()
  document.documentElement.classList.remove('dark')
})
function start(path = '/') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
  return userEvent.setup()
}
it('filters accents and opens the converter', async () => {
  const user = start()
  await user.type(screen.getByRole('searchbox'), 'temperature')
  expect(screen.queryByText('IMC')).toBeNull()
  await user.click(screen.getByText('Température'))
  await user.click(screen.getByText(/Utiliser les valeurs/))
  await user.click(screen.getByText('Calculer'))
  expect(screen.getByText('98,60')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Favori' }))
  await user.click(screen.getAllByText('Favoris')[0])
  expect(screen.getByText('Température')).toBeVisible()
  expect(screen.queryByText('IMC')).toBeNull()
})
it('changes theme and language', async () => {
  const user = start()
  await user.click(screen.getByRole('button', { name: 'Mode sombre' }))
  await user.click(screen.getByRole('button', { name: 'FR — Switch to English' }))
  expect(document.documentElement).toHaveClass('dark')
  expect(document.documentElement.lang).toBe('en')
  expect(screen.getByText('Body surface area')).toBeVisible()
})
it('handles unknown calculators', () => {
  start('/calculateurs/inconnu')
  expect(screen.getByText(/404/)).toBeVisible()
})
