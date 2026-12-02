// Competitions on /members/portal: newest event first. The Office API will also
// send them in this order once the matching Office change is live; we sort here
// too so the page is correct even if the API still returns insertion order.
export function sortCompetitionsNewestFirst<T extends { competitionDate?: string | null; category?: string | null; id?: number }>(rows: readonly T[]): T[] {
  const day = (v: unknown) => {
    const s = String(v ?? '')
    return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : ''
  }
  return [...rows].sort((a, b) => {
    const da = day(a.competitionDate), db = day(b.competitionDate)
    if (da !== db) return db.localeCompare(da)
    const ca = String(a.category ?? ''), cb = String(b.category ?? '')
    if (ca !== cb) return ca.localeCompare(cb)
    return (a.id ?? 0) - (b.id ?? 0)
  })
}
