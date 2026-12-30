import { act, render, renderHook, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import App from './App'
import { useLocalData } from './preferences'
import { canRecord, historySchema, keys, loadLocal, save, type Entry } from './storage'

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
  document.documentElement.lang = 'fr'
  document.documentElement.classList.remove('dark')
})
it('accepts only valid output units and domains for each tool', () => {
  const rows: Entry[] = [
    ['surface-corporelle', 'm²', 1.84],
    ['glycemie', 'mmol/L', 0],
    ['glycemie', 'mg/dL', 90],
    ['pression-moyenne', 'mmHg', 93.33],
    ['temperature', '°F', -459.67],
    ['unites', 'µg', 0],
    ['imc', 'kg/m²', 22.86],
  ].map(([calculatorId, unit, value]) => ({
    calculatorId: calculatorId as Entry['calculatorId'],
    unit: String(unit),
    value: Number(value),
    date: new Date().toISOString(),
    id: crypto.randomUUID(),
  }))
  expect(historySchema.safeParse(rows).success).toBe(true)
  for (const row of rows) {
    expect(historySchema.safeParse([{ ...row, unit: 'unknown' }]).success).toBe(false)
    expect(historySchema.safeParse([{ ...row, value: -500 }]).success).toBe(false)
  }
})
it('discards corrupt favorites and fails closed if storage access changes', () => {
  save(keys.favorites, ['unknown'])
  expect(loadLocal()).toMatchObject({ ids: [], failed: true })
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error()
  })
  expect(canRecord()).toBe(false)
})
it('does not restore history after revocation in another tab', () => {
  const { result } = renderHook(useLocalData)
  act(() => result.current.toggleHistory())
  act(() => result.current.record('imc', 22.86, 'kg/m²'))
  expect(result.current.rows).toHaveLength(1)
  act(() => result.current.record('imc', NaN, 'kg/m²'))
  expect(result.current.rows).toHaveLength(1)
  act(() => result.current.settings.theme.toggle())
  expect(result.current.rows).toHaveLength(1)
  act(() => window.dispatchEvent(new StorageEvent('storage', { key: 'other' })))
  localStorage.removeItem(keys.history)
  save(keys.preferences, { historyEnabled: false, dark: true, english: true })
  act(() => result.current.record('imc', 20, 'kg/m²'))
  expect(result.current.prefs.historyEnabled).toBe(false)
  expect(result.current.prefs.english).toBe(true)
  act(() => window.dispatchEvent(new StorageEvent('storage', { key: keys.preferences })))
  expect(result.current.rows).toEqual([])
  expect(localStorage.getItem(keys.history)).toBeNull()
})
it('does not resurrect entries cleared in another tab', () => {
  const { result } = renderHook(useLocalData)
  act(() => result.current.toggleHistory())
  act(() => result.current.record('glycemie', 90, 'mg/dL'))
  save(keys.history, [])
  act(() => result.current.record('imc', 22, 'kg/m²'))
  expect(result.current.rows.map((row) => row.calculatorId)).toEqual(['imc'])
})
it('synchronizes favorites and locale without opting into history', () => {
  const { result } = renderHook(useLocalData)
  save(keys.favorites, ['temperature'])
  save(keys.preferences, { dark: true, english: true, historyEnabled: false })
  act(() => window.dispatchEvent(new StorageEvent('storage', { key: keys.favorites })))
  expect(result.current.ids).toEqual(['temperature'])
  expect(result.current.prefs.english).toBe(true)
  act(() => result.current.toggleFavorite('temperature'))
  expect(result.current.ids).toEqual([])
  expect(canRecord()).toBe(false)
})
it('refuses to activate history when consent cannot be saved', () => {
  const { result } = renderHook(useLocalData)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error()
  })
  act(() => result.current.toggleHistory())
  expect(result.current.failed).toBe(true)
  expect(result.current.prefs.historyEnabled).toBe(false)
})
it('lets a keyboard user change history preferences and erase stored results', async () => {
  const user = userEvent.setup()
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  )
  const menu = screen.getByRole('button', { name: 'Menu' })
  await user.click(menu)
  await user.keyboard('{Escape}')
  expect(menu).toHaveFocus()
  await user.click(menu)
  await user.click(screen.getByText('Paramètres'))
  await user.click(screen.getByText('Historique et confidentialité'))
  const control = screen.getByRole('switch')
  await user.click(control)
  expect(canRecord()).toBe(true)
  await user.click(control)
  expect(canRecord()).toBe(false)
  expect(localStorage.getItem(keys.history)).toBeNull()
})
it('changes dimension, rejects overflow and clears a valid result', async () => {
  const user = userEvent.setup()
  render(
    <MemoryRouter initialEntries={['/calculateurs/unites']}>
      <App />
    </MemoryRouter>,
  )
  const [from, to] = screen.getAllByRole('combobox')
  await user.selectOptions(from, 'L')
  await user.selectOptions(to, 'µL')
  const value = screen.getByRole('textbox')
  await user.click(value)
  await user.paste('9'.repeat(306))
  await user.click(screen.getByText('Calculer'))
  expect(screen.getByRole('alert')).toHaveTextContent('hors plage')
  await user.clear(value)
  await user.type(value, '1')
  await user.click(screen.getByText('Calculer'))
  expect(screen.getByText('Copier le résultat')).toBeVisible()
  await user.selectOptions(from, 'µL')
  expect(screen.queryByText('Copier le résultat')).toBeNull()
  await user.selectOptions(from, 'mL')
  expect(to).toHaveValue('L')
})
