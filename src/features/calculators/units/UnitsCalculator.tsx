import { CalculatorForm } from '../shared/CalculatorForm'
import { useText } from '../../../preferences'
import { calculateUnits } from './calculate'
import { unitsSchema, units, dimension, scales } from './schema'

export function UnitsCalculator() {
  const t = useText()
  return (
    <CalculatorForm
      schema={unitsSchema}
      calculate={calculateUnits}
      conversion={units}
      dimension={dimension}
      precision={6}
      fields={[{ name: 'value', label: t('Valeur', 'Value'), example: t('1,5', '1.5') }]}
      formula={({ from, to }) =>
        to +
        ' = ' +
        from +
        ' × 10^(' +
        (scales[from as keyof typeof scales] - scales[to as keyof typeof scales]) +
        ')'
      }
      hint={t(
        'Masse, volume ou longueur. Entrez une valeur positive ou nulle.',
        'Mass, volume or length. Enter a non-negative value.',
      )}
      reference="https://www.nist.gov/pml/owm/metric-si-prefixes"
      source="NIST · SI Prefixes"
    />
  )
}
