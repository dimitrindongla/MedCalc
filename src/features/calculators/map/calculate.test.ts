import { expect, it } from 'vitest'
import { calculateMap as calculate } from './calculate'
const sample = { systolic: 120, diastolic: 80 } as const
it('keeps full precision', () => expect(calculate(sample)).toBeCloseTo(280 / 3, 12))
it.each([NaN, Infinity, -Infinity])('rejects %s', (value) =>
  expect(() => calculate({ ...sample, systolic: value })).toThrow(),
)
it('rejects invalid values and overflow', () => {
  expect(() => calculate({ ...sample, ...{ diastolic: 121 } })).toThrow()
  expect(() => calculate({ ...sample, ...{ diastolic: 0 } })).toThrow()
  expect(() => calculate({ ...sample, ...{ systolic: 1.79e308, diastolic: 1.79e308 } })).toThrow()
})
it('allows equal pressures', () => expect(calculate({ systolic: 80, diastolic: 80 })).toBe(80))
