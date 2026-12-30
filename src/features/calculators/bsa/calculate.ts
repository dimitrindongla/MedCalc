import type { BsaInput } from './types'
import { bsaSchema } from './schema'
import { checked } from '../shared/numbers'
export function calculateBsa(input: BsaInput): number {
  const data = bsaSchema.parse(input)
  const { weightKg, heightCm } = data
  return checked(Math.sqrt((heightCm * weightKg) / 3600), true)
}
