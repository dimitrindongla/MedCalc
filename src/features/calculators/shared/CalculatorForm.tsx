import { useState, type FormEvent } from 'react'
import type { z } from 'zod'
import { ArrowLeftRight, Copy } from 'lucide-react'
import { Button, Field, ResultPanel } from '../../../ui/controls'
import { useText, useRecord } from '../../../preferences'
import { decimal, formatNumber } from './numbers'

type Pair = { from: string; to: string }
type Props<T> = {
  fields: readonly { name: keyof T & string; label: string; example: string }[]
  schema: z.ZodType<T>
  calculate: (input: T) => number
  conversion?: readonly string[]
  dimension?: (unit: string) => string
  unit?: string
  precision?: number
  formula: string | ((pair: Pair) => string)
  hint: string
  reference: string
  source: string
  extraReference?: string
}

function CopyButton({ text }: { text: string }) {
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
            : t('Sélectionnez le résultat pour le copier.', 'Select the result to copy it.')}
      </span>
    </div>
  )
}

export function CalculatorForm<T>({
  schema,
  calculate,
  fields,
  conversion,
  dimension,
  unit,
  precision = 2,
  formula,
  hint,
  reference,
  source,
  extraReference,
}: Props<T>) {
  const t = useText()
  const defaults = { from: conversion?.[0] ?? '', to: conversion?.[1] ?? '' }
  const [pair, setPair] = useState(defaults)
  const [values, setValues] = useState<Record<string, string>>({})
  const record = useRecord()
  const [result, setResult] = useState<number | null>(null)
  const [errors, setErrors] = useState<string[]>([])
  const { from, to } = pair
  const options = conversion?.filter((u) => dimension?.(u) === dimension?.(from))
  const formatted = result === null ? '' : formatNumber(result, t('fr-FR', 'en-US'), precision)
  const suffix = unit ?? to
  function clear() {
    setResult(null)
    setErrors([])
  }
  function change(next: Pair) {
    clear()
    setPair(next)
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    clear()
    const numbers = Object.fromEntries(
      fields.map(({ name }) => [name, decimal(values[name] ?? '')]),
    )
    const parsed = schema.safeParse({ ...numbers, ...pair })
    if (!parsed.success) {
      const keys = parsed.error.issues.map((issue) => String(issue.path[0]))
      setErrors(keys)
      const target = event.currentTarget.elements.namedItem(keys[0])
      if (target instanceof HTMLElement) target.focus()
      return
    }
    try {
      const computed = calculate(parsed.data)
      setResult(computed)
      record(computed, suffix)
    } catch (error) {
      if (!(error instanceof RangeError)) throw error
      setErrors(['result'])
    }
  }
  const selectClass = 'mt-1.5 h-[50px] w-full rounded-lg border bg-paper px-3 text-lg dark:bg-ink'
  return (
    <form
      noValidate
      onSubmit={submit}
      className="grid min-w-0 gap-x-3 gap-y-3.5 text-sm md:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)]"
    >
      <p className="md:col-span-2">{hint}</p>
      <div className="grid gap-4 md:col-span-2 lg:grid-cols-2">
        {fields.map(({ name, label, example }) => (
          <div className="min-w-0" key={name}>
            <label htmlFor={name}>{label}</label>
            <Field
              id={name}
              name={name}
              required
              inputMode="decimal"
              className="mt-1.5 min-w-0 h-[50px] border-current text-xl aria-invalid:border-error"
              placeholder={example}
              value={values[name] ?? ''}
              onChange={(event) => {
                clear()
                setValues({ ...values, [name]: event.target.value })
              }}
              aria-invalid={errors.includes(name)}
              aria-describedby={
                errors.includes(name) || errors.includes('result') ? 'calculation-error' : undefined
              }
            />
          </div>
        ))}
        {conversion && (
          <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-1">
            <label>
              {t('De', 'From')}
              <select
                className={selectClass}
                value={from}
                onChange={(event) => {
                  const next = event.target.value
                  const destination =
                    next === to
                      ? from
                      : dimension?.(next) === dimension?.(to)
                        ? to
                        : conversion.find((u) => u !== next && dimension?.(u) === dimension?.(next))
                  change({ from: next, to: destination ?? next })
                }}
              >
                {conversion.map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </label>
            <Button
              className="h-[50px]"
              aria-label={t('Inverser les unités', 'Swap units')}
              onClick={() => change({ from: to, to: from })}
            >
              <ArrowLeftRight size={18} aria-hidden />
            </Button>
            <label>
              {t('Vers', 'To')}
              <select
                className={selectClass}
                value={to}
                onChange={(e) => change({ from, to: e.target.value })}
              >
                {options
                  ?.filter((u) => u !== from)
                  .map((u) => (
                    <option key={u}>{u}</option>
                  ))}
              </select>
            </label>
          </div>
        )}
      </div>
      {errors.length > 0 && (
        <p
          role="alert"
          id="calculation-error"
          className="border-l-4 border-error pl-2 md:col-span-2"
        >
          {errors.includes('result')
            ? t('Résultat hors plage.', 'Result out of range.')
            : t('Vérifiez les champs indiqués.', 'Check the highlighted fields.')}{' '}
          {hint}
        </p>
      )}
      <Button
        className="min-h-0 justify-self-start max-md:min-h-11 md:col-span-2 md:mt-1"
        onClick={() => {
          clear()
          setValues(Object.fromEntries(fields.map((f) => [f.name, f.example])))
          setPair(defaults)
        }}
      >
        {t('Utiliser les valeurs d’exemple', 'Use example values')}
      </Button>
      <Button type="submit" className="min-h-12 bg-brand text-base text-navy hover:bg-brand/85">
        {t('Calculer', 'Calculate')}
      </Button>
      <Button
        className="min-h-12 border text-base max-md:order-2"
        onClick={() => {
          clear()
          setValues({})
          setPair(defaults)
          document.getElementById(fields[0].name)?.focus()
        }}
      >
        {t('Réinitialiser', 'Reset')}
      </Button>
      <div aria-live="polite" aria-atomic="true" className="min-w-0 md:col-span-2">
        {result === null ? (
          <section className="min-h-[206px] rounded-xl border p-5">
            <p>{t('Résultat du calcul', 'Calculation result')}</p>
            <p aria-hidden className="my-4 text-6xl font-bold">
              —
            </p>
            <p>{t('Le résultat apparaîtra ici.', 'Your result will appear here.')}</p>
          </section>
        ) : (
          <ResultPanel>
            <p>{t('Résultat du calcul', 'Calculation result')}</p>
            <output
              aria-label={t('Résultat du calcul', 'Calculation result')}
              className="my-3 block break-all text-4xl font-bold text-brand lg:text-6xl"
            >
              {formatted}{' '}
              <span className="whitespace-nowrap align-middle text-xl text-paper">{suffix}</span>
            </output>
            <CopyButton key={formatted} text={formatted + ' ' + suffix} />
          </ResultPanel>
        )}
      </div>
      <div className="order-3 space-y-2 md:col-span-2">
        <strong>{t('Formule utilisée', 'Formula')}</strong>
        <p className="text-base">{typeof formula === 'string' ? formula : formula(pair)}</p>
        <p className="text-xs">
          {t(
            'Usage éducatif uniquement. Pas de décision clinique.',
            'For educational use only. Not for clinical decisions.',
          )}{' '}
          <a lang="en" className="inline-block min-h-6 py-1 underline" href={reference}>
            {source}
          </a>{' '}
          {extraReference && (
            <a className="inline-block min-h-6 py-1 underline" href={extraReference}>
              Mosteller (PMC)
            </a>
          )}
        </p>
      </div>
    </form>
  )
}
