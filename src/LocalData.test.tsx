import { afterEach, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import App from './App'
import { keys, save } from './storage'

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})
function start(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
  return userEvent.setup()
}
it('keeps calculations available if quota is exhausted', async () => {
  save(keys.preferences, { dark: false, english: false, historyEnabled: true })
  const original = [
    {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      calculatorId: 'imc',
      value: 23,
      unit: 'kg/m²',
    },
  ]
  save(keys.history, original)
  const user = start('/calculateurs/imc')
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('quota', 'QuotaExceededError')
  })
  await user.click(screen.getByText(/Utiliser les valeurs/))
  await user.click(screen.getByText('Calculer'))
  expect(screen.getByText('22,86')).toBeVisible()
  expect(screen.getByRole('alert')).toBeVisible()
  expect(localStorage.getItem(keys.history)).toBe(JSON.stringify(original))
})
it('requires confirmation and supports individual removal', async () => {
  save(keys.preferences, { dark: false, english: false, historyEnabled: true })
  save(
    keys.history,
    [1, 2].map((value) => ({
      id: crypto.randomUUID(),
      calculatorId: 'unites',
      date: new Date().toISOString(),
      value,
      unit: 'g',
    })),
  )
  const user = start('/historique')
  await user.click(screen.getAllByRole('button', { name: /Supprimer/ })[0])
  expect(screen.getAllByRole('listitem')).toHaveLength(1)
  const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true)
  await user.click(screen.getByText('Effacer l’historique'))
  expect(screen.getAllByRole('listitem')).toHaveLength(1)
  await user.click(screen.getByText('Effacer l’historique'))
  expect(confirm).toHaveBeenCalledTimes(2)
  expect(screen.getByText('Aucun calcul enregistré.')).toBeVisible()
})
it('keeps favorites usable in memory without storage', async () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error()
  })
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error()
  })
  const user = start('/calculateurs/imc')
  await user.click(screen.getByRole('button', { name: 'Favori' }))
  await user.click(screen.getAllByText('Favoris')[0])
  await user.click(screen.getByRole('button', { name: /Retirer des favoris/ }))
  expect(screen.getByText('Aucun calculateur favori.')).toBeVisible()
})
