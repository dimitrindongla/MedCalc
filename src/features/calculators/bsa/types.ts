import type { z } from 'zod'
import type { bsaSchema } from './schema'
export type BsaInput = z.infer<typeof bsaSchema>
