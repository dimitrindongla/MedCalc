import { expect, it } from 'vitest'
import { calculateTemperature } from './temperature/calculate'
import { units as temperatures } from './temperature/schema'
import { calculateUnits } from './units/calculate'
import { units, dimension } from './units/schema'
import { calculateGlucose } from './glucose/calculate'
import { units as glucose } from './glucose/schema'
import { decimal, formatNumber } from './shared/numbers'

it('round trips every temperature pair including identity', () => {
  for (const from of temperatures)
    for (const to of temperatures)
      for (const value of [0, 37, 100, 310.15]) {
        const converted = calculateTemperature({ from, to, value })
        expect(calculateTemperature({ from: to, to: from, value: converted })).toBeCloseTo(
          value,
          10,
        )
      }
})
it('round trips both glucose units without rounding', () => {
  for (const from of glucose)
    for (const to of glucose) {
      const value = calculateGlucose({ from, to, value: 90 })
      expect(calculateGlucose({ from: to, to: from, value })).toBeCloseTo(90, 12)
    }
})
it('checks all 100 metric pairs and rejects incompatible dimensions', () => {
  for (const from of units)
    for (const to of units) {
      const convert = () => calculateUnits({ from, to, value: 1.23456789 })
      if (dimension(from) !== dimension(to)) expect(convert).toThrow()
      else
        expect(calculateUnits({ from: to, to: from, value: convert() })).toBeCloseTo(1.23456789, 12)
    }
})
it('rejects underflow and formats without reporting a false zero', () => {
  expect(decimal('0.' + '0'.repeat(330) + '1')).toBeNaN()
  expect(() => calculateUnits({ from: 'µg', to: 'kg', value: Number.MIN_VALUE })).toThrow()
  expect(formatNumber(0.0001, 'fr', 2)).toBe('1,00E-4')
  expect(formatNumber(0, 'en', 2)).toBe('0.00')
  expect(formatNumber(1e13, 'en', 6)).toBe('1E13')
})
