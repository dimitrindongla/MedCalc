import type { UnitsInput } from './types'
import { unitsSchema, scales } from './schema'
import { checked } from '../shared/numbers'
export function calculateUnits(input: UnitsInput): number {
  const data = unitsSchema.parse(input)
  const { value, from, to } = data
  const power = scales[from] - scales[to]
  return checked(power >= 0 ? value * 10 ** power : value / 10 ** -power, value > 0)
}
