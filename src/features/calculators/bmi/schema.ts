import { z } from 'zod'

const measurement = z
  .string()
  .trim()
  .regex(/^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/)
  .transform((value) => Number(value.replace(',', '.')))
  .pipe(z.number().positive())
export const bmiSchema = z.object({ weightKg: measurement, heightCm: measurement })
