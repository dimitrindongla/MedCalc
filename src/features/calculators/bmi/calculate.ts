import type { BmiInput } from './types'

export function calculateBmi({ weightKg, heightCm }: BmiInput): number {
  if (!Number.isFinite(weightKg) || weightKg <= 0 || !Number.isFinite(heightCm) || heightCm <= 0)
    throw new RangeError('Invalid BMI input')
  const result = weightKg / (heightCm / 100) ** 2
  if (!Number.isFinite(result) || result <= 0) throw new RangeError('Invalid BMI result')
  return result
}
