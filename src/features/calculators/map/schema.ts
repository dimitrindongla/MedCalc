import { z } from 'zod'

export const mapSchema = z
  .object({ systolic: z.number().positive(), diastolic: z.number().positive() })
  .refine(({ systolic, diastolic }) => systolic >= diastolic, { path: ['systolic'] })
