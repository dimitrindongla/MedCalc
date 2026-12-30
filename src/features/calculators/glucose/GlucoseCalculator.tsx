import { CalculatorForm } from '../shared/CalculatorForm'
import { useText } from '../../../preferences'
import { calculateGlucose } from './calculate'
import { glucoseSchema, units } from './schema'

export function GlucoseCalculator() {
  const t = useText()
  return (
    <CalculatorForm
      schema={glucoseSchema}
      calculate={calculateGlucose}
      conversion={units}
      fields={[{ name: 'value', label: t('Valeur', 'Value'), example: '90' }]}
      formula={({ from, to }) =>
        from === to
          ? '× 1'
          : from === 'mg/dL'
            ? t('mmol/L = mg/dL ÷ 18,018', 'mmol/L = mg/dL ÷ 18.018')
            : t('mg/dL = mmol/L × 18,018', 'mg/dL = mmol/L × 18.018')
      }
      hint={t(
        'Glucose uniquement. Entrez une valeur positive ou nulle.',
        'Glucose only. Enter a non-negative value.',
      )}
      reference="https://www.ncbi.nlm.nih.gov/books/NBK348987/"
      source="NCBI · Glucose"
    />
  )
}
