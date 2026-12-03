/**
 * Overall FIKC (Forza Invitational Karate Cup) Division One and Division Two
 * league champions, as published on the FIKC Hall of Fame.
 * Public pages use initial + surname only.
 */

export type LeagueChampion = {
  name: string
  club: string
}

export type LeagueSeasonRow = {
  year: number
  /** Shown in the Year column when it should not be a bare number. */
  yearLabel?: string
  divisionOne: LeagueChampion | 'tbu' | 'cancelled' | 'unpublished'
  divisionTwo: LeagueChampion | 'tbu' | 'cancelled' | 'unpublished'
  footnote?: string
}

export const FIKC_LEAGUE_CHAMPIONS_PATH = '/league-champions'
export const FIKC_LEAGUE_CHAMPIONS_NAV_LABEL = 'League Champions'

export const FIKC_LEAGUE_CHAMPIONS: LeagueSeasonRow[] = [
  {
    year: 2025,
    divisionOne: 'tbu',
    divisionTwo: 'tbu',
  },
  {
    year: 2024,
    divisionOne: { name: 'L. Morgan', club: 'JHKA' },
    divisionTwo: { name: 'T. Barrett-Shaw', club: 'JHKA' },
  },
  {
    year: 2023,
    divisionOne: { name: 'Z. Chapman', club: 'JHKA' },
    divisionTwo: { name: 'J. Gwilliam', club: 'JHKA' },
    footnote:
      'The FIKC Hall of Fame names Z. Chapman (JHKA) as the 2023 Division One champion. The published 2023 Division One final points table lists K. Yogarajah (Forza) and Z. Chapman (JHKA) level on 860 points, both marked 1st. No published tie-break was found.',
  },
  {
    year: 2022,
    yearLabel: '2020–2022',
    divisionOne: 'cancelled',
    divisionTwo: 'cancelled',
  },
  {
    year: 2021,
    yearLabel: '2020–2022',
    divisionOne: 'cancelled',
    divisionTwo: 'cancelled',
  },
  {
    year: 2020,
    yearLabel: '2020–2022',
    divisionOne: 'cancelled',
    divisionTwo: 'cancelled',
  },
  {
    year: 2019,
    divisionOne: { name: 'K. Yogarajah', club: 'Forza' },
    divisionTwo: { name: 'K. Ubor', club: 'JHKA' },
  },
  {
    year: 2018,
    divisionOne: { name: 'M. Dowling', club: 'Forza' },
    divisionTwo: { name: 'J. Durrant', club: 'Forza' },
  },
  {
    year: 2017,
    divisionOne: { name: 'M. Dowling', club: 'Forza' },
    divisionTwo: 'unpublished',
  },
]

/** One table row per distinct year label, newest first. Collapses 2020–2022. */
export function fikcLeagueChampionRows(): LeagueSeasonRow[] {
  const seen = new Set<string>()
  const rows: LeagueSeasonRow[] = []
  for (const row of FIKC_LEAGUE_CHAMPIONS) {
    const key = row.yearLabel ?? String(row.year)
    if (seen.has(key)) continue
    seen.add(key)
    rows.push(row)
  }
  return rows
}

export function formatChampionCell(
  value: LeagueSeasonRow['divisionOne'],
): string {
  if (value === 'tbu') return 'TBU (to be updated)'
  if (value === 'cancelled') return 'Cancelled (COVID-19)'
  if (value === 'unpublished') return 'Name not published'
  return `${value.name} – ${value.club}`
}

export const FIKC_2019_DIVISION_THREE_NOTE =
  '2019 also had a trial Division Three. The Hall of Fame names J. Balldock (JHKA) as that year’s Division Three champion.'

export const FIKC_2026_NOTE =
  'The 2026 season has held its three events. Official Division One and Division Two champions have not been announced yet, so that year is not in the table.'
