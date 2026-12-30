type Translation = { fr: string; en: string }
export type Calculator = {
  id: string
  title: Translation
  description: Translation
  unit: string
  aliases: readonly string[]
}
export const tools = [
  {
    id: 'imc',
    title: { fr: 'IMC', en: 'BMI' },
    description: { fr: 'Indice de masse corporelle', en: 'Body mass index' },
    unit: 'kg/m²',
    aliases: [],
  },
  {
    id: 'surface-corporelle',
    title: { fr: 'Surface corporelle', en: 'Body surface area' },
    description: { fr: 'Formule de Mosteller', en: 'Mosteller formula' },
    unit: 'm²',
    aliases: ['BSA'],
  },
  {
    id: 'glycemie',
    title: { fr: 'Glycémie', en: 'Blood glucose' },
    description: { fr: 'Conversion d’unités', en: 'Unit conversion' },
    unit: 'mg/dL',
    aliases: ['blood sugar'],
  },
  {
    id: 'temperature',
    title: { fr: 'Température', en: 'Temperature' },
    description: { fr: 'Conversion °C, °F, K', en: 'Convert °C, °F, K' },
    unit: '°C',
    aliases: ['Celsius', 'Fahrenheit', 'Kelvin'],
  },
  {
    id: 'unites',
    title: { fr: 'Unités', en: 'Units' },
    description: { fr: 'Masse, volume, longueur', en: 'Mass, volume, length' },
    unit: 'SI',
    aliases: [],
  },
  {
    id: 'pression-moyenne',
    title: { fr: 'Pression artérielle moyenne', en: 'Mean arterial pressure' },
    description: { fr: 'Estimation en mmHg', en: 'Estimate in mmHg' },
    unit: 'MAP',
    aliases: ['PAM', 'Pression moyenne', 'Mean pressure'],
  },
] as const satisfies readonly Calculator[]

export type Tool = (typeof tools)[number]
export function calculatorPath(id: Tool['id']) {
  return '/calculateurs/' + id
}

function normalize(value: string) {
  return value
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[’']/g, "'")
    .trim()
    .replace(/\s+/g, ' ')
}
export function searchCalculators(query: string) {
  const term = normalize(query)
  return tools.filter(({ title, description, unit, aliases }) =>
    [title.fr, title.en, description.fr, description.en, unit, ...aliases].some((value) =>
      normalize(value).includes(term),
    ),
  )
}
