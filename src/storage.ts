import { z } from 'zod'
import { tools, type Tool } from './catalog/tools'
import { minimum } from './features/calculators/temperature/schema'
import { units } from './features/calculators/units/schema'

export const keys = {
  preferences: 'medcalc:preferences:v1',
  favorites: 'medcalc:favorites:v1',
  history: 'medcalc:history:v1',
}
export type Id = Tool['id']
const calculator = z.enum(tools.map((tool) => tool.id))
const preferences = z.strictObject({
  dark: z.boolean(),
  english: z.boolean(),
  historyEnabled: z.boolean(),
})
const favorites = z.array(calculator).transform((ids) => [...new Set(ids)])
const entry = z
  .strictObject({
    calculatorId: calculator,
    id: z.uuid(),
    date: z.iso.datetime(),
    value: z.number(),
    unit: z.string(),
  })
  .refine(({ calculatorId, value, unit }) => {
    switch (calculatorId) {
      case 'imc':
        return unit === 'kg/m²' && value > 0
      case 'surface-corporelle':
        return unit === 'm²' && value > 0
      case 'pression-moyenne':
        return unit === 'mmHg' && value > 0
      case 'glycemie':
        return ['mg/dL', 'mmol/L'].includes(unit) && value >= 0
      case 'unites':
        return units.some((u) => u === unit) && value >= 0
      case 'temperature':
        return Object.hasOwn(minimum, unit) && value >= minimum[unit as keyof typeof minimum]
    }
  })
export type Entry = z.infer<typeof entry>
export const historySchema = z
  .array(entry)
  .max(50)
  .refine((rows) => new Set(rows.map((row) => row.id)).size === rows.length)
export function prepend(rows: Entry[], row: Entry) {
  const valid = entry.safeParse(row)
  return valid.success
    ? [valid.data, ...rows.filter((item) => item.id !== row.id)].slice(0, 50)
    : rows
}

export function save(key: string, data: unknown) {
  try {
    if (data === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}
function read<T>(key: string, schema: z.ZodType<T>) {
  const raw = localStorage.getItem(key)
  if (raw === null) return undefined
  try {
    return schema.parse(JSON.parse(raw))
  } catch {
    save(key, null)
    return null
  }
}
export function loadLocal() {
  let failed = false
  const defaults = { dark: false, english: false, historyEnabled: false }
  let prefs = defaults
  let ids: Id[] = []
  let rows: Entry[] = []
  try {
    const stored = read(keys.preferences, preferences)
    if (stored === undefined) {
      prefs = {
        ...defaults,
        dark: localStorage.getItem('dark') === 'true',
        english: localStorage.getItem('english') === 'true',
      }
    } else if (stored) prefs = stored
    else failed = true
    if (prefs.historyEnabled) {
      const saved = read(keys.history, historySchema)
      if (saved) rows = saved
      else {
        prefs = { ...prefs, historyEnabled: false }
        failed = true
      }
    } else if (localStorage.getItem(keys.history) !== null) {
      failed = !save(keys.history, null) || failed
    }
  } catch {
    failed = true
    prefs = { ...prefs, historyEnabled: false }
  }
  try {
    const saved = read(keys.favorites, favorites)
    if (saved === undefined)
      ids = tools
        .filter((tool) => localStorage.getItem('favorite:' + tool.id) === 'true')
        .map((tool) => tool.id)
    else if (saved) ids = saved
    else failed = true
  } catch {
    failed = true
  }
  return { prefs, ids, rows, failed }
}

export function canRecord() {
  try {
    return (
      read(keys.preferences, preferences)?.historyEnabled === true &&
      localStorage.getItem(keys.history) !== null
    )
  } catch {
    return false
  }
}
