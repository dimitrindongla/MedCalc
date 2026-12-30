import { createContext, useContext, useEffect, useState } from 'react'
import { canRecord, keys, loadLocal, prepend, save, type Id, type Entry } from './storage'

export const Language = createContext(false)
export function useText() {
  const english = useContext(Language)
  return (fr: string, en: string) => (english ? en : fr)
}

export function useLocalData() {
  const [state, set] = useState(loadLocal)
  const { prefs, ids, failed } = state
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key !== null && !Object.values(keys).includes(event.key)) return
      const next = loadLocal()
      set(next)
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  function toggleFavorite(id: Id) {
    const next = ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]
    const ok = save(keys.favorites, next)
    set({ ...state, ids: next, failed: !ok || failed })
  }
  function toggle(key: 'dark' | 'english') {
    const next = {
      ...prefs,
      [key]: !prefs[key],
      historyEnabled: prefs.historyEnabled && canRecord(),
    }
    const ok = save(keys.preferences, next)
    set({
      ...state,
      prefs: next,
      rows: next.historyEnabled ? state.rows : [],
      failed: !ok || failed,
    })
  }
  function disable(error = false) {
    const next = { ...prefs, historyEnabled: false }
    const erased = save(keys.history, null)
    const updated = save(keys.preferences, next)
    if (!updated) save(keys.preferences, null)
    set({ ...state, prefs: next, rows: [], failed: failed || error || !erased || !updated })
  }
  function toggleHistory() {
    if (prefs.historyEnabled) return disable()
    const next = { ...prefs, historyEnabled: true }
    if (!save(keys.history, []) || !save(keys.preferences, next)) return disable(true)
    set({ ...state, prefs: next, rows: [] })
  }
  function updateHistory(change: (rows: Entry[]) => Entry[]) {
    // Another tab may have deleted entries or revoked consent before its storage event arrived.
    const current = loadLocal()
    if (!current.prefs.historyEnabled) {
      set(current)
      return
    }
    const next = change(current.rows)
    if (next === current.rows) return
    if (!save(keys.history, next)) {
      set({ ...state, failed: true })
      return
    }
    set({ ...state, rows: next })
  }
  function record(calculatorId: Id, value: number, unit: string) {
    if (!prefs.historyEnabled) return
    try {
      updateHistory((rows) =>
        prepend(rows, {
          calculatorId,
          id: crypto.randomUUID(),
          date: new Date().toISOString(),
          value,
          unit,
        }),
      )
    } catch {
      set({ ...state, failed: true })
    }
  }
  return {
    ...state,
    toggleFavorite,
    toggleHistory,
    record,
    remove: (id: string) => updateHistory((rows) => rows.filter((row) => row.id !== id)),
    clear: () => updateHistory(() => []),
    settings: {
      theme: { active: prefs.dark, toggle: () => toggle('dark') },
      language: { active: prefs.english, toggle: () => toggle('english') },
    },
  }
}
export const LocalData = createContext<ReturnType<typeof useLocalData> | null>(null)
export const CurrentCalculator = createContext<Id | null>(null)
export function useRecord() {
  const data = useContext(LocalData)
  const id = useContext(CurrentCalculator)
  return (value: number, unit: string) => {
    if (id) data?.record(id, value, unit)
  }
}
