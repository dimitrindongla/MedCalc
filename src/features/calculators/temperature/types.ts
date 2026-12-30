import type { z } from 'zod'
import type { temperatureSchema } from './schema'
export type TemperatureInput = z.infer<typeof temperatureSchema>
