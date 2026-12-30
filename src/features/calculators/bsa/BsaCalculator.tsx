import { CalculatorForm } from '../shared/CalculatorForm'
import { useText } from '../../../preferences'
import { calculateBsa } from './calculate'
import { bsaSchema } from './schema'

export function BsaCalculator() {
  const t = useText()
  return (
    <CalculatorForm
      schema={bsaSchema}
      calculate={calculateBsa}
      fields={[
        { name: 'weightKg', label: t('Poids (kg)', 'Weight (kg)'), example: '70' },
        { name: 'heightCm', label: t('Taille (cm)', 'Height (cm)'), example: '175' },
      ]}
      unit="m²"
      formula={t(
        'Mosteller · √(taille (cm) × poids (kg) / 3600)',
        'Mosteller · √(height (cm) × weight (kg) / 3600)',
      )}
      hint={t(
        'Estimation de la surface corporelle. Entrez deux valeurs positives.',
        'Estimated body surface area. Enter two positive values.',
      )}
      extraReference="https://pmc.ncbi.nlm.nih.gov/articles/PMC9891482/"
      reference="https://www.va.gov/vdl/documents/Clinical/CPRS-Clinical_Reminders/pxrm_2_mm.pdf"
      source="VA · Clinical Reminders"
    />
  )
}
