import { expect, it } from 'vitest'
import { calculateBmi } from './calculate'
import type { BmiInput } from './types'

it.each([
  [70, 175, 22.86],
  [80, 180, 24.69],
  [65, 170, 22.49],
])('computes %d kg at %d cm without rounding', (weightKg, heightCm, expected) => {
  const input: BmiInput = Object.freeze({ weightKg, heightCm })
  expect(calculateBmi(input)).toBe(weightKg / (heightCm / 100) ** 2)
  expect(calculateBmi(input)).toBeCloseTo(expected, 2)
})
it.each([0, -1, NaN, Infinity, -Infinity])('rejects %s in either field', (value) => {
  expect(() => calculateBmi({ weightKg: value, heightCm: 175 })).toThrow(RangeError)
  expect(() => calculateBmi({ weightKg: 70, heightCm: value })).toThrow(RangeError)
})
it.each([Number.MIN_VALUE, Number.MAX_VALUE])(
  'rejects invalid results at height %s',
  (heightCm) => {
    expect(() => calculateBmi({ weightKg: 70, heightCm })).toThrow(RangeError)
  },
)
