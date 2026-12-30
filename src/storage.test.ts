import { afterEach, it, expect, vi } from 'vitest'
import { loadLocal, historySchema, keys, prepend, save, type Entry } from './storage'
afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})
const row: Entry = {
  calculatorId: 'imc',
  id: crypto.randomUUID(),
  date: new Date().toISOString(),
  value: 22.86,
  unit: 'kg/m²',
}
it('keeps only the 50 most recent valid results', () => {
  let rows: Entry[] = []
  for (let value = 1; value <= 55; value++)
    rows = prepend(rows, { ...row, id: crypto.randomUUID(), value })
  expect(rows).toHaveLength(50)
  expect(rows[0].value).toBe(55)
  expect(rows[49].value).toBe(6)
  expect(historySchema.safeParse(rows).success).toBe(true)
  for (const value of [0, -1, NaN, Infinity]) expect(prepend(rows, { ...row, value })).toBe(rows)
})
it('rejects extra data, bad dates, duplicate ids and inconsistent units', () => {
  for (const invalid of [
    { ...row, weightKg: 70 },
    { ...row, date: 'yesterday' },
    { ...row, unit: 'K' },
    { ...row, calculatorId: 'temperature', unit: 'K', value: -1 },
  ])
    expect(historySchema.safeParse([invalid]).success).toBe(false)
  expect(historySchema.safeParse([row, row]).success).toBe(false)
})
it('ignores corrupt consent and removes orphaned results', () => {
  localStorage.setItem(keys.preferences, '{')
  save(keys.history, [row])
  save(keys.favorites, ['imc', 'imc'])
  expect(loadLocal()).toMatchObject({ prefs: { historyEnabled: false }, rows: [], ids: ['imc'] })
  expect(localStorage.getItem(keys.history)).toBeNull()
})
it('fails closed on invalid history and inaccessible storage', () => {
  save(keys.preferences, { dark: true, english: true, historyEnabled: true })
  save(keys.history, [{ ...row, raw: 'no' }])
  expect(loadLocal().prefs.historyEnabled).toBe(false)
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error()
  })
  expect(loadLocal()).toMatchObject({ failed: true, prefs: { historyEnabled: false } })
})
