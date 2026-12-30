import { expect, it } from 'vitest'
import { calculateUnits as calculate } from './calculate'
const sample = { value: 1.5, from: 'g', to: 'mg' } as const
it('keeps full precision', () => expect(calculate(sample)).toBeCloseTo(1500, 12))
it.each([NaN, Infinity, -Infinity])('rejects %s', (value) =>
  expect(() => calculate({ ...sample, value: value })).toThrow(),
)
it('rejects invalid values and overflow', () => {
  expect(() => calculate({ ...sample, ...{ value: -1 } })).toThrow()
  expect(() => calculate({ ...sample, ...{ to: 'm' } })).toThrow()
  expect(() => calculate({ ...sample, ...{ to: 'L' } })).toThrow()
  expect(() => calculate({ ...sample, ...{ value: 1e308 } })).toThrow()
})
it('supports mass, volume and length', () => {
  for (const [from, to, value, expected] of [
    ['kg', 'µg', 1, 1e9],
    ['µg', 'kg', 1, 1e-9],
    ['L', 'µL', 1, 1e6],
    ['mL', 'L', 1, 0.001],
    ['m', 'mm', 1, 1000],
    ['cm', 'm', 1, 0.01],
    ['mg', 'g', 0, 0],
  ] as const)
    expect(calculate({ from, to, value })).toBe(expected)
})
