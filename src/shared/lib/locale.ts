/** UI locale: Austrian German. */
export const locale = 'de-AT'

const dateFormat = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric' })

/** "2026-11-14" → "14.11.2026". Returns the input unchanged if it isn't a valid date. */
export function formatDate(isoDate: string): string {
  const date = new Date(isoDate)
  return Number.isNaN(date.getTime()) ? isoDate : dateFormat.format(date)
}

/** Fixed fraction digits with a decimal comma: (4.1) → "4,1", (4.1, 2) → "4,10". */
export function formatNumber(value: number, fractionDigits = 1): string {
  return value.toLocaleString(locale, { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits })
}
