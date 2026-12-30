export type BmiInput = { weightKg: number; heightCm: number }
export type BmiFields = Record<keyof BmiInput, string>
