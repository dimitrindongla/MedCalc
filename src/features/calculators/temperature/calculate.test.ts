import { expect, it } from 'vitest'
import { calculateTemperature as calculate } from './calculate'
const sample = { value: 37, from: '°C', to: '°F' } as const
it('keeps full precision', () => expect(calculate(sample)).toBeCloseTo(98.6, 12))
it.each([NaN, Infinity, -Infinity])('rejects %s', (value) =>
  expect(() => calculate({ ...sample, value: value })).toThrow(),
)
it('rejects invalid values and overflow', () => {
  expect(() => calculate({ ...sample, ...{ value: -273.16 } })).toThrow()
  expect(() => calculate({ ...sample, ...{ from: '°F', value: -459.68 } })).toThrow()
  expect(() => calculate({ ...sample, ...{ from: 'K', value: -0.01 } })).toThrow()
  expect(() => calculate({ ...sample, ...{ value: 1.7e308 } })).toThrow()
})
it('converts all scales including absolute zero', () => {
  for (const [from, to, value, expected] of [
    ['°C', 'K', 0, 273.15],
    ['°F', 'K', -459.67, 0],
    ['K', '°F', 0, -459.67],
    ['°F', '°C', 32, 0],
    ['K', '°C', 273.15, 0],
    ['°C', '°F', -273.15, -459.67],
  ] as const)
    expect(calculate({ from, to, value })).toBeCloseTo(expected, 10)
})
