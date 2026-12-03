import { describe, it, expect } from 'vitest'
import { readFileSync } from 'fs'
import {
  FIKC_2019_DIVISION_THREE_NOTE,
  FIKC_2026_NOTE,
  FIKC_LEAGUE_CHAMPIONS,
  FIKC_LEAGUE_CHAMPIONS_NAV_LABEL,
  FIKC_LEAGUE_CHAMPIONS_PATH,
  fikcLeagueChampionRows,
  formatChampionCell,
} from '@/lib/fikc-league-champions'
import { headerAboutLinks } from '@/lib/site-nav'

const page = readFileSync('app/league-champions/page.tsx', 'utf8')
const data = readFileSync('lib/fikc-league-champions.ts', 'utf8')
const sitemap = readFileSync('app/sitemap.ts', 'utf8')

const FULL_FIRST_NAMES = [
  'Malachi',
  'Jessica',
  'Kobe',
  'Khemi',
  'Khemilya',
  'Zane',
  'Lois',
  'Taye',
  'James',
]

describe('FIKC League Champions page', () => {
  it('is linked from the About Forza header dropdown', () => {
    expect(FIKC_LEAGUE_CHAMPIONS_PATH).toBe('/league-champions')
    expect(FIKC_LEAGUE_CHAMPIONS_NAV_LABEL).toBe('League Champions')
    expect(headerAboutLinks).toContainEqual({
      href: '/league-champions',
      label: 'League Champions',
    })
  })

  it('is in the public sitemap', () => {
    expect(sitemap).toContain("'/league-champions'")
  })

  it('shows 2025 as TBU (to be updated) in both divisions', () => {
    const row = FIKC_LEAGUE_CHAMPIONS.find((r) => r.year === 2025)
    expect(row?.divisionOne).toBe('tbu')
    expect(row?.divisionTwo).toBe('tbu')
    expect(formatChampionCell('tbu')).toBe('TBU (to be updated)')
    expect(page).toContain('formatChampionCell')
  })

  it('includes a 2023 Division One tie footnote without choosing a winner from points', () => {
    const row = FIKC_LEAGUE_CHAMPIONS.find((r) => r.year === 2023)
    expect(row?.footnote).toMatch(/Z\. Chapman/)
    expect(row?.footnote).toMatch(/K\. Yogarajah/)
    expect(row?.footnote).toMatch(/860/)
    expect(row?.footnote).toMatch(/tie-break/i)
    expect(page).toContain('footnote-2023')
  })

  it('uses initial plus surname only in the data, page and notes', () => {
    const publicText = [data, page, FIKC_2019_DIVISION_THREE_NOTE, FIKC_2026_NOTE].join('\n')
    for (const name of FULL_FIRST_NAMES) {
      const re = new RegExp(`\\b${name}\\b`)
      expect(publicText).not.toMatch(re)
    }
    expect(formatChampionCell({ name: 'L. Morgan', club: 'JHKA' })).toBe('L. Morgan – JHKA')
    expect(formatChampionCell({ name: 'T. Barrett-Shaw', club: 'JHKA' })).toBe(
      'T. Barrett-Shaw – JHKA',
    )
  })

  it('lists seasons newest first and collapses the cancelled COVID years', () => {
    const years = fikcLeagueChampionRows().map((row) => row.yearLabel ?? String(row.year))
    expect(years).toEqual(['2025', '2024', '2023', '2020–2022', '2019', '2018', '2017'])
    const covid = fikcLeagueChampionRows().find((row) => row.yearLabel === '2020–2022')
    expect(formatChampionCell(covid!.divisionOne)).toBe('Cancelled (COVID-19)')
    expect(formatChampionCell(covid!.divisionTwo)).toBe('Cancelled (COVID-19)')
  })

  it('does not invent a 2026 champion', () => {
    expect(FIKC_LEAGUE_CHAMPIONS.some((row) => row.year === 2026)).toBe(false)
    expect(FIKC_2026_NOTE.toLowerCase()).toMatch(/not been announced/)
  })
})
