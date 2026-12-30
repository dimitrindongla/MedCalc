import type { z } from 'zod'
import type { mapSchema } from './schema'
export type MapInput = z.infer<typeof mapSchema>
