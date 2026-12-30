import type { TemperatureInput } from './types'
import { temperatureSchema, minimum } from './schema'
import { checked } from '../shared/numbers'
export function calculateTemperature(input: TemperatureInput): number {
  const data = temperatureSchema.parse(input)
  const { value, from, to } = data
  if (from === to) return value
  if (value === minimum[from]) return minimum[to]
  if (from === '°C') return checked(to === 'K' ? value + 273.15 : value * 1.8 + 32)
  if (from === '°F') return checked(to === 'K' ? (value + 459.67) / 1.8 : (value - 32) / 1.8)
  return checked(to === '°C' ? value - 273.15 : value * 1.8 - 459.67)
}
