import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { cleanLeagueRows, leagueLine, isLeagueAttendance } from '@/lib/members/fikc-league'

describe('portal FIKC league standing', () => {
  it('words a standing in plain English', () => {
    expect(leagueLine({ season: '2026', division: 'Division 2', rank: 33, of: 49, points: 10, events: 1 }))
      .toBe('FIKC 2026 league, Division 2: 33rd of 49 · 10 points · 1 event attended')
    expect(leagueLine({ season: '2026', division: 'Division 1', rank: 32, of: 33, points: 20, events: 2 }))
      .toBe('FIKC 2026 league, Division 1: 32nd of 33 · 20 points · 2 events attended')
    expect(leagueLine({ season: '2026', division: 'Division 2', rank: 1, of: 5, points: 800, events: 0 }))
      .toBe('FIKC 2026 league, Division 2: 1st of 5 · 800 points')
  })
  it('drops malformed rows and tolerates an older Office with no league', () => {
    expect(cleanLeagueRows(undefined)).toEqual([])
    expect(cleanLeagueRows('x')).toEqual([])
    expect(cleanLeagueRows([null, { season: '2026' }, { season: '2026', division: 'D', rank: 0, of: 3, points: 1, events: 1 }])).toEqual([])
    expect(cleanLeagueRows([{ season: '2026', division: 'Division 2', rank: 3, of: 9, points: 30, events: 3, extra: 'x' }]))
      .toEqual([{ season: '2026', division: 'Division 2', rank: 3, of: 9, points: 30, events: 3 }])
  })
  it('flags medal-less league attendance rows only', () => {
    expect(isLeagueAttendance({ category: 'League attendance', medal: null, result: '10 league points' })).toBe(true)
    expect(isLeagueAttendance({ category: 'League attendance', medal: 'gold', result: '1st' })).toBe(false)
    expect(isLeagueAttendance({ category: 'Kumite', medal: null, result: '3rd' })).toBe(false)
  })
  it('the portal page renders the league card and does not hide league-only members', () => {
    const src = readFileSync('app/members/portal/page.tsx', 'utf8')
    expect(src).toContain('cleanLeagueRows')
    expect(src).toContain('leagueRows.length > 0')
  })
})
