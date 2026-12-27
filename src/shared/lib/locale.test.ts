import { describe, expect, it } from 'vitest'
import { formatDate, formatNumber } from './locale'

describe('locale formatting', () => {
  it('formats ISO dates the Austrian way', () => {
    expect(formatDate('2026-11-04')).toBe('04.11.2026')
  })

  it('returns invalid dates unchanged', () => {
    expect(formatDate('')).toBe('')
    expect(formatDate('not a date')).toBe('not a date')
  })

  it('uses a decimal comma', () => {
    expect(formatNumber(4.1, 2)).toBe('4,10')
  })
})
