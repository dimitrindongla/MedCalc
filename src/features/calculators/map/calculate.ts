import type { MapInput } from './types'
import { mapSchema } from './schema'
import { checked } from '../shared/numbers'
export function calculateMap(input: MapInput): number {
  const data = mapSchema.parse(input)
  return checked((data.systolic + 2 * data.diastolic) / 3, true)
}
