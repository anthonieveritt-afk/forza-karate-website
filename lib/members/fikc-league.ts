// FIKC league standing on /members/portal (Competitions). The Office sends `fikcLeague` rows;
// never trust the shape: anything malformed is dropped and shows nothing.
export type FikcLeagueRow = { season: string; division: string; rank: number; of: number; points: number; events: number }

const ordinal = (n: number) => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return `${n}${s[(v - 20) % 10] || s[v] || s[0]}` }
const int = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) && v >= 0 ? v : null)

export function cleanLeagueRows(raw: unknown): FikcLeagueRow[] {
  if (!Array.isArray(raw)) return []
  const out: FikcLeagueRow[] = []
  for (const r of raw as Record<string, unknown>[]) {
    if (!r || typeof r !== 'object') continue
    const rank = int(r.rank), of = int(r.of), points = int(r.points), events = int(r.events)
    if (typeof r.season !== 'string' || typeof r.division !== 'string' || !r.season || !r.division) continue
    if (rank === null || rank < 1 || of === null || points === null || events === null) continue
    out.push({ season: r.season.slice(0, 8), division: r.division.slice(0, 40), rank, of, points, events })
  }
  return out
}

/** "2026 league, Division 2: 33rd of 49 · 10 points · 1 event attended" */
export function leagueLine(r: FikcLeagueRow): string {
  const parts = [`${ordinal(r.rank)} of ${r.of}`, `${r.points} point${r.points === 1 ? '' : 's'}`]
  if (r.events > 0) parts.push(`${r.events} event${r.events === 1 ? '' : 's'} attended`)
  return `FIKC ${r.season} league, ${r.division}: ${parts.join(' · ')}`
}

export const isLeagueAttendance = (e: { category?: string | null; medal?: string | null; result?: string | null }) =>
  !e.medal && e.category === 'League attendance' && !!e.result
