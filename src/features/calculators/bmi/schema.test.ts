import { expect, it, expectTypeOf } from 'vitest'
import { bmiSchema } from './schema'
import type { BmiFields, BmiInput } from './types'
it('parses both separators into typed measurements', () => {
  const fields: BmiFields = { weightKg: ' 70,5 ', heightCm: '175.25' }
  const values = bmiSchema.parse(fields)
  expectTypeOf(values).toEqualTypeOf<BmiInput>()
  expect(values).toEqual({ weightKg: 70.5, heightCm: 175.25 })
})
it.each([
  '',
  '  ',
  '-2',
  '0',
  '0,00',
  'NaN',
  'Infinity',
  '1,2.3',
  '65kg',
  '1e2',
  '0x10',
  '9'.repeat(400),
])('rejects invalid decimal %s', (value) => {
  expect(bmiSchema.safeParse({ weightKg: value, heightCm: '175' }).success).toBe(false)
  expect(bmiSchema.safeParse({ weightKg: '70', heightCm: value }).success).toBe(false)
})
