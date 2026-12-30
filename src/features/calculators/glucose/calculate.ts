import type { GlucoseInput } from './types'
import { glucoseSchema } from './schema'
import { checked } from '../shared/numbers'
export function calculateGlucose(input: GlucoseInput): number {
  const data = glucoseSchema.parse(input)
  const { value, from, to } = data
  return checked(
    from === to ? value : from === 'mg/dL' ? value / 18.018 : value * 18.018,
    value > 0,
  )
}
