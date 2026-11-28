// Closed weeks for each dojo, 2026-27. Source: club-operations closed-calendar-2026-27.md (26 Oct 2026).
// Rayleigh and Upminster do NOT share one holiday calendar: Rayleigh follows its school trust's term dates,
// Upminster follows Havering. They differ at Whitsun 2027 (Rayleigh two weeks, Upminster one).
// Dates are ISO YYYY-MM-DD, inclusive weekdays. `next` is the Monday classes restart.

export type ClosedRange = {
  label: string
  start: string
  end: string
  next: string
  /** Shown under the dates when the exact dates still need confirming. */
  note?: string
}

export type DojoTermDates = { id: 'rayleigh' | 'upminster'; name: string; venue: string; follows: string; closed: ClosedRange[]; summer: string }

export const TERM_DATES_UPDATED = '26 October 2026'

export const TERM_DATES: DojoTermDates[] = [
  {
    id: 'rayleigh',
    name: 'Rayleigh',
    venue: 'Rayleigh Primary School, Love Lane, SS6 7DD',
    follows: 'Rayleigh follows the term dates of the school trust that runs the hall.',
    closed: [
      { label: 'Autumn half-term', start: '2026-10-26', end: '2026-10-30', next: '2026-11-02' },
      { label: 'Christmas break', start: '2026-12-21', end: '2027-01-01', next: '2027-01-04' },
      { label: 'February half-term', start: '2027-02-15', end: '2027-02-19', next: '2027-02-22' },
      { label: 'Easter break', start: '2027-03-26', end: '2027-04-09', next: '2027-04-12', note: 'Approximate: we will confirm the exact dates nearer the time.' },
      { label: 'Whitsun break (two weeks)', start: '2027-05-31', end: '2027-06-11', next: '2027-06-14' },
    ],
    summer: 'Summer break starts in late July 2027 (last class date to be confirmed). Classes restart in September 2027.',
  },
  {
    id: 'upminster',
    name: 'Upminster',
    venue: 'Minor Hall, St Lawrence Church Hall, Corbets Tey Road, RM14 2BB',
    follows: 'Upminster follows the Havering term dates.',
    closed: [
      { label: 'Autumn half-term', start: '2026-10-26', end: '2026-10-30', next: '2026-11-02' },
      { label: 'Christmas break', start: '2026-12-21', end: '2027-01-01', next: '2027-01-04' },
      { label: 'February half-term', start: '2027-02-15', end: '2027-02-19', next: '2027-02-22' },
      { label: 'Easter break', start: '2027-03-26', end: '2027-04-09', next: '2027-04-12' },
      { label: 'May half-term (one week)', start: '2027-05-31', end: '2027-06-04', next: '2027-06-07' },
    ],
    summer: 'Summer break starts after Thursday 22 July 2027. Classes restart in September 2027.',
  },
]

const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', { timeZone: 'Europe/London', ...opts })

/** "Mon 21 Dec 2026 – Fri 1 Jan 2027" */
export function formatRange(start: string, end: string) {
  const o: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }
  return `${fmt(start, o)} – ${fmt(end, o)}`
}

export function formatMonday(iso: string) {
  return fmt(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

/** Closed ranges that have not finished yet (by London date). */
export function upcomingClosed(d: DojoTermDates, today: string): ClosedRange[] {
  return d.closed.filter((r) => r.end >= today)
}

export function londonToday(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}
