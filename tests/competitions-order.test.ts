import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { sortCompetitionsNewestFirst } from '@/lib/members/competitions-order'

describe('portal competitions order', () => {
  it('shows newest event first, then category, then id', () => {
    const ordered = sortCompetitionsNewestFirst([
      { id: 1, competitionDate: '2026-03-01', category: 'Kata' },
      { id: 2, competitionDate: '2026-09-20', category: 'Senior Open Weight - Kumite' },
      { id: 3, competitionDate: '2026-09-20', category: '14+ Years - Mixed Kata' },
      { id: 4, competitionDate: '2025-03-15', category: 'Mixed Senior Open Kumite' },
    ])
    expect(ordered.map((r) => r.id)).toEqual([3, 2, 1, 4])
  })
  it('does not mutate the input', () => {
    const rows = [{ id: 1, competitionDate: '2026-01-01' }, { id: 2, competitionDate: '2026-12-01' }]
    expect(sortCompetitionsNewestFirst(rows)[0].id).toBe(2)
    expect(rows[0].id).toBe(1)
  })
  it('the portal page sorts competitions before rendering', () => {
    const page = readFileSync('app/members/portal/page.tsx', 'utf8')
    expect(page).toContain('sortCompetitionsNewestFirst(')
    expect(page).toContain('competitionsRaw')
  })
})
