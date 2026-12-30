import { z } from 'zod'

export const bsaSchema = z.object({
  weightKg: z.number().positive(),
  heightCm: z.number().positive(),
})
