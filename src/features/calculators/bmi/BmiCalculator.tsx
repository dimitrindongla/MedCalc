import { useRef, useState, type FormEvent } from 'react'
import { formatNumber } from '../shared/numbers'
import { Copy } from 'lucide-react'
import { useText, useRecord } from '../../../preferences'
import { Button, Field, ResultPanel } from '../../../ui/controls'
import { calculateBmi } from './calculate'
import { bmiSchema } from './schema'
import type { BmiFields } from './types'

const empty = { weightKg: '', heightCm: '' }

function CopyResult({ text }: { text: string }) {
  const t = useText()
  const [copied, setCopied] = useState<boolean>()
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button className="gap-2 text-brand" onClick={copy}>
        <Copy size={16} aria-hidden />
        {t('Copier le résultat', 'Copy result')}
      </Button>
      <span role="status">
        {copied === undefined
          ? ''
          : copied
            ? t('Copié', 'Copied')
            : t(
                'Copie impossible. Sélectionnez le résultat.',
                'Copy unavailable. Select the result.',
              )}
      </span>
    </div>
  )
}

export function BmiCalculator() {
  const t = useText()
  const [fields, setFields] = useState<BmiFields>(empty)
  const [invalid, setInvalid] = useState<string[]>([])
  const record = useRecord()
  const [result, setResult] = useState<number | null>(null)
  const weight = useRef<HTMLInputElement>(null)
  const height = useRef<HTMLInputElement>(null)
  function update(next: BmiFields) {
    setFields(next)
    setInvalid([])
    setResult(null)
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const parsed = bmiSchema.safeParse(fields)
    if (!parsed.success) {
      const keys = parsed.error.issues.map((issue) => String(issue.path[0]))
      setInvalid(keys)
      const first = keys.includes('weightKg') ? weight : height
      first.current?.focus()
      return
    }
    try {
      const computed = calculateBmi(parsed.data)
      setResult(computed)
      record(computed, 'kg/m²')
    } catch (error) {
      if (!(error instanceof RangeError)) throw error
      setInvalid(['result'])
    }
  }
  const formatted = result === null ? '' : formatNumber(result, t('fr-FR', 'en-US'), 2)
  const inputs = [
    { key: 'weightKg', label: t('Poids', 'Weight'), unit: 'kg', ref: weight },
    { key: 'heightCm', label: t('Taille', 'Height'), unit: 'cm', ref: height },
  ] as const
  return (
    <form
      noValidate
      onSubmit={submit}
      className="grid min-w-0 gap-x-3 gap-y-3.5 text-sm md:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)]"
    >
      <p className="md:col-span-2">
        {t(
          'Renseignez les valeurs. Résultat à titre éducatif.',
          'Enter your weight and height. For educational use only.',
        )}
      </p>
      <div className="grid gap-4 md:col-span-2 lg:grid-cols-2">
        {inputs.map(({ key, label, unit, ref }) => {
          const error = invalid.includes(key)
          return (
            <div key={key}>
              <label htmlFor={key}>
                {label}
                <span className="sr-only"> ({unit})</span>
              </label>
              <div className="relative mt-1.5">
                <Field
                  ref={ref}
                  id={key}
                  required
                  inputMode="decimal"
                  placeholder={key === 'weightKg' ? '—' : '175'}
                  className="h-[50px] border-current pr-12 text-xl placeholder:text-current aria-invalid:border-error"
                  value={fields[key]}
                  onChange={(event) => update({ ...fields, [key]: event.target.value })}
                  aria-invalid={error}
                  aria-describedby={
                    error ? key + '-error' : invalid.includes('result') ? 'bmi-range' : undefined
                  }
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {unit}
                </span>
              </div>
              {error && (
                <p id={key + '-error'} role="alert" className="mt-1 border-l-4 border-error pl-2">
                  {fields[key].trim()
                    ? t('Saisissez un nombre positif valide.', 'Enter a valid positive number.')
                    : t('Ce champ est obligatoire.', 'This field is required.')}
                </p>
              )}
            </div>
          )
        })}
      </div>
      <Button
        className="min-h-0 justify-self-start max-md:min-h-11 md:col-span-2 md:mt-1"
        onClick={() => update({ weightKg: '70', heightCm: '175' })}
      >
        {t('Utiliser les valeurs d’exemple', 'Use example values')}
      </Button>
      <Button type="submit" className="min-h-12 text-base bg-brand text-navy hover:bg-brand/85">
        {t('Calculer', 'Calculate')}
      </Button>
      <Button
        className="min-h-12 text-base border max-md:order-2"
        onClick={() => {
          update(empty)
          weight.current?.focus()
        }}
      >
        {t('Réinitialiser', 'Reset')}
      </Button>
      {invalid.includes('result') && (
        <p id="bmi-range" role="alert" className="border-l-4 border-error pl-2 md:col-span-2">
          {t('Calcul impossible. Vérifiez les valeurs.', 'Unable to calculate. Check the values.')}
        </p>
      )}
      <div aria-live="polite" aria-atomic="true" className="min-w-0 md:col-span-2">
        {result === null ? (
          <section className="min-h-[206px] rounded-xl border p-5 md:col-span-2">
            <p>{t('Résultat du calcul', 'Calculation result')}</p>
            <p aria-hidden className="mt-1 mb-3 text-6xl font-bold leading-[80px]">
              —
            </p>
            <p>{t('Le résultat apparaîtra ici.', 'Your result will appear here.')}</p>
          </section>
        ) : (
          <div className="min-w-0 md:col-span-2">
            <ResultPanel>
              <p>{t('Résultat du calcul', 'Calculation result')}</p>
              <output
                aria-label={t('IMC', 'BMI')}
                className="my-3 block break-all text-4xl font-bold text-brand md:text-5xl lg:text-6xl"
              >
                {formatted}{' '}
                <span className="whitespace-nowrap align-middle text-xl text-paper">kg/m²</span>
              </output>
              <CopyResult key={formatted} text={formatted + ' kg/m²'} />
            </ResultPanel>
          </div>
        )}
      </div>
      <div className="order-3 space-y-2 md:col-span-2">
        <strong>{t('Formule utilisée', 'Formula')}</strong>
        <p className="text-base">
          {t('IMC = poids (kg) / taille² (m²)', 'BMI = weight (kg) / height² (m²)')}
        </p>
        <p className="text-xs">
          {t(
            'Usage éducatif uniquement. Pas de décision clinique.',
            'For educational use only. Not for clinical decisions.',
          )}{' '}
          <a
            className="inline-block min-h-6 py-1 underline"
            href="https://www.cdc.gov/bmi/about/"
            lang="en"
          >
            CDC — About Body Mass Index (BMI)
          </a>
        </p>
      </div>
    </form>
  )
}
