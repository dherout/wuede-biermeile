/** 412.3 → "6:52,3" */
export function formatDuration(seconds: number | null | undefined): string {
  if (seconds == null || !Number.isFinite(seconds)) return '–'
  // Round to tenths before splitting, so 59.96 becomes "1:00,0" and not "0:60,0".
  const tenths = Math.round(seconds * 10)
  const m = Math.floor(tenths / 600)
  const sec = ((tenths % 600) / 10).toFixed(1).padStart(4, '0').replace('.', ',')
  return `${m}:${sec}`
}

/** "6:52,3" | "6:52.3" | "412,3" → 412.3; returns null for empty/invalid input. */
export function parseDuration(input: string): number | null {
  const trimmed = input.trim().replace(',', '.')
  if (!trimmed) return null
  const parts = trimmed.split(':')
  if (parts.length > 2) return null
  const nums = parts.map(Number)
  if (nums.some((n) => !Number.isFinite(n) || n < 0)) return null
  const total = nums.length === 2 ? nums[0]! * 60 + nums[1]! : nums[0]!
  return total > 0 ? Math.round(total * 10) / 10 : null
}
