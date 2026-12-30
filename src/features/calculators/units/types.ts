import type { z } from 'zod'
import type { unitsSchema } from './schema'
export type UnitsInput = z.infer<typeof unitsSchema>
