import { expect, it } from 'vitest'
import { calculateBsa as calculate } from './calculate'
const sample = { weightKg: 70, heightCm: 175 } as const
it('keeps full precision', () =>
  expect(calculate(sample)).toBeCloseTo(Math.sqrt((175 * 70) / 3600), 12))
it.each([NaN, Infinity, -Infinity])('rejects %s', (value) =>
  expect(() => calculate({ ...sample, weightKg: value })).toThrow(),
)
it('rejects invalid values and overflow', () => {
  expect(() => calculate({ ...sample, ...{ heightCm: 0 } })).toThrow()
  expect(() => calculate({ ...sample, ...{ weightKg: -1 } })).toThrow()
  expect(() => calculate({ ...sample, ...{ weightKg: 1e308 } })).toThrow()
})
