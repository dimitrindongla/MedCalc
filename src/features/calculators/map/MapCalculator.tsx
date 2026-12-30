import { CalculatorForm } from '../shared/CalculatorForm'
import { useText } from '../../../preferences'
import { calculateMap } from './calculate'
import { mapSchema } from './schema'

export function MapCalculator() {
  const t = useText()
  return (
    <CalculatorForm
      schema={mapSchema}
      calculate={calculateMap}
      fields={[
        { name: 'systolic', label: t('PAS (mmHg)', 'SBP (mmHg)'), example: '120' },
        { name: 'diastolic', label: t('PAD (mmHg)', 'DBP (mmHg)'), example: '80' },
      ]}
      unit="mmHg"
      formula={t('PAM ≈ (PAS + 2 × PAD) / 3', 'MAP ≈ (SBP + 2 × DBP) / 3')}
      hint={t(
        'Estimation uniquement. PAS ≥ PAD, avec deux pressions positives.',
        'Estimate only. SBP ≥ DBP, both pressures must be positive.',
      )}
      reference="https://www.ncbi.nlm.nih.gov/medgen/1830648"
      source="NCBI · MedGen"
    />
  )
}
