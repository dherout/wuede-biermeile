import { describe, expect, it } from 'vitest'
import { formatDuration, parseDuration } from './duration'

describe('formatDuration', () => {
  it.each([
    [412.3, '6:52,3'],
    [60, '1:00,0'],
    [5.04, '0:05,0'],
    [59.96, '1:00,0'],
    [119.97, '2:00,0'],
    [0, '0:00,0'],
  ])('%s → %s', (input, expected) => expect(formatDuration(input)).toBe(expected))

  it('shows a dash for missing values', () => {
    expect(formatDuration(null)).toBe('–')
  })
})

describe('parseDuration', () => {
  it.each([
    ['6:52,3', 412.3],
    ['6:52.3', 412.3],
    ['412,3', 412.3],
    ['412.3', 412.3],
    [' 7:05 ', 425],
  ])('%s → %s', (input, expected) => expect(parseDuration(input)).toBe(expected))

  it.each(['', 'abc', '1:2:3', '-5', '0'])('rejects “%s”', (input) => expect(parseDuration(input)).toBeNull())

  it('round-trips with formatDuration', () => {
    expect(parseDuration(formatDuration(531))).toBe(531)
  })
})
