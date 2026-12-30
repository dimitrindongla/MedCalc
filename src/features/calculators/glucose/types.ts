import type { z } from 'zod'
import type { glucoseSchema } from './schema'
export type GlucoseInput = z.infer<typeof glucoseSchema>
