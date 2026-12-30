import { expect, it } from 'vitest'
import { calculateGlucose as calculate } from './calculate'
const sample = { value: 90, from: 'mg/dL', to: 'mmol/L' } as const
it('keeps full precision', () => expect(calculate(sample)).toBeCloseTo(90 / 18.018, 12))
it.each([NaN, Infinity, -Infinity])('rejects %s', (value) =>
  expect(() => calculate({ ...sample, value: value })).toThrow(),
)
it('rejects invalid values and overflow', () => {
  expect(() => calculate({ ...sample, ...{ value: -1 } })).toThrow()
  expect(() => calculate({ ...sample, ...{ value: 1e308, from: 'mmol/L', to: 'mg/dL' } })).toThrow()
})
it('converts back and accepts zero', () => {
  expect(calculate({ value: 5, from: 'mmol/L', to: 'mg/dL' })).toBe(5 * 18.018)
  expect(calculate({ ...sample, value: 0 })).toBe(0)
})
