import { it, expect } from 'vitest'
import { decimal, formatNumber } from './numbers'
it('formats tiny conversions without losing them', () => {
  expect(formatNumber(1e-9, 'fr-FR', 6)).toBe('1E-9')
  expect(formatNumber(1.12345678, 'en-US', 6)).toBe('1.123457')
  expect(decimal('-2,75')).toBe(-2.75)
  expect(decimal('1.5')).toBe(1.5)
  for (const v of ['', '1,2.3', '1e6', '0x10']) expect(decimal(v)).toBeNaN()
})
