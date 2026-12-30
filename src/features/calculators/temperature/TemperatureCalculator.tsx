import { CalculatorForm } from '../shared/CalculatorForm'
import { useText } from '../../../preferences'
import { calculateTemperature } from './calculate'
import { temperatureSchema, units } from './schema'

export function TemperatureCalculator() {
  const t = useText()
  return (
    <CalculatorForm
      schema={temperatureSchema}
      calculate={calculateTemperature}
      conversion={units}
      fields={[{ name: 'value', label: t('Valeur', 'Value'), example: '37' }]}
      formula={({ from, to }) => {
        const rules: Record<string, string> = {
          '°C°F': '°F = °C × 9/5 + 32',
          '°F°C': '°C = (°F − 32) × 5/9',
          '°CK': 'K = °C + 273.15',
          'K°C': '°C = K − 273.15',
          '°FK': 'K = (°F + 459.67) × 5/9',
          'K°F': '°F = K × 9/5 − 459.67',
        }
        const rule = rules[from + to] ?? '× 1'
        return t(rule.replace('.', ','), rule)
      }}
      hint={t(
        'Minimum absolu : −273,15 °C, −459,67 °F ou 0 K.',
        'Absolute minimum: −273.15 °C, −459.67 °F or 0 K.',
      )}
      reference="https://www.nist.gov/pml/owm/si-units-temperature"
      source="NIST · SI Units – Temperature"
    />
  )
}
