import { z } from 'zod'
export const units = ['°C', '°F', 'K'] as const
export const minimum = { '°C': -273.15, '°F': -459.67, K: 0 }
export const temperatureSchema = z
  .object({ value: z.number(), from: z.enum(units), to: z.enum(units) })
  .refine(({ value, from }) => value >= minimum[from], { path: ['value'] })
