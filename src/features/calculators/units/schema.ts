import { z } from 'zod'
export const units = ['g', 'mg', 'kg', 'µg', 'L', 'mL', 'µL', 'm', 'cm', 'mm'] as const
export const scales = { kg: 3, g: 0, mg: -3, µg: -6, L: 0, mL: -3, µL: -6, m: 0, cm: -2, mm: -3 }
export function dimension(unit: string) {
  return unit.endsWith('g') ? 'mass' : unit.endsWith('L') ? 'volume' : 'length'
}
export const unitsSchema = z
  .object({ value: z.number().nonnegative(), from: z.enum(units), to: z.enum(units) })
  .refine(({ from, to }) => dimension(from) === dimension(to), { path: ['to'] })
