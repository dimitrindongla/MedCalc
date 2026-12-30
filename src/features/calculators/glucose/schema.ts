import { z } from 'zod'
export const units = ['mg/dL', 'mmol/L'] as const
export const glucoseSchema = z.object({
  value: z.number().nonnegative(),
  from: z.enum(units),
  to: z.enum(units),
})
