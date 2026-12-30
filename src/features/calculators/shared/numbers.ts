export function checked(value: number, positive = false) {
  if (!Number.isFinite(value) || (positive && value <= 0)) throw new RangeError('Out of range')
  return value === 0 ? 0 : value
}
export function decimal(raw: string) {
  const text = raw.trim().replace(',', '.')
  if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(text)) return NaN
  const n = Number(text)
  return n === 0 && /[1-9]/.test(text) ? NaN : n
}
export function formatNumber(value: number, locale: string, precision: number) {
  const small = value !== 0 && Math.abs(value) < 10 ** -precision
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: precision === 2 ? 2 : 0,
    maximumFractionDigits: precision,
    notation: small || Math.abs(value) >= 1e12 ? 'scientific' : 'standard',
  }).format(value)
}
