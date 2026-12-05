/**
 * Homepage Christmas decorations (banner, falling snow, side characters).
 *
 * To switch them off immediately, set CHRISTMAS_ENABLED to false and ship.
 * They also turn off by themselves outside 1 December to 6 January (UK time, inclusive).
 */

/** Set this to false to hide the decorations at once, even during the season. */
export const CHRISTMAS_ENABLED = true

/** 1 December (month is 1–12). */
export const CHRISTMAS_SEASON_START = { month: 12, day: 1 } as const

/** 6 January, inclusive. */
export const CHRISTMAS_SEASON_END = { month: 1, day: 6 } as const

export const CHRISTMAS_MESSAGE = 'Merry Christmas to all members'

const LONDON = 'Europe/London'

function londonMonthAndDay(now: Date): { month: number; day: number } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: LONDON,
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(now)
  const month = Number(parts.find((p) => p.type === 'month')?.value)
  const day = Number(parts.find((p) => p.type === 'day')?.value)
  return { month, day }
}

export function isWithinChristmasSeason(now: Date = new Date()): boolean {
  const { month, day } = londonMonthAndDay(now)
  if (month === CHRISTMAS_SEASON_START.month && day >= CHRISTMAS_SEASON_START.day) return true
  if (month === CHRISTMAS_SEASON_END.month && day <= CHRISTMAS_SEASON_END.day) return true
  return false
}

export function shouldShowChristmasDecorations(
  now: Date = new Date(),
  enabled: boolean = CHRISTMAS_ENABLED,
): boolean {
  if (!enabled) return false
  return isWithinChristmasSeason(now)
}
