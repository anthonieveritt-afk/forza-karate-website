import type { Metadata } from 'next'
import { pageMeta } from '@/lib/seo'
import {
  FIKC_2019_DIVISION_THREE_NOTE,
  FIKC_2026_NOTE,
  FIKC_LEAGUE_CHAMPIONS_PATH,
  fikcLeagueChampionRows,
  formatChampionCell,
} from '@/lib/fikc-league-champions'

export const metadata: Metadata = pageMeta({
  path: FIKC_LEAGUE_CHAMPIONS_PATH,
  title: 'FIKC League Champions',
  description:
    'Overall Division One and Division Two league champions of the Forza Invitational Karate Cup (FIKC).',
})

export default function FikcLeagueChampionsPage() {
  const rows = fikcLeagueChampionRows()
  const footnotes = rows.filter((row) => row.footnote)

  return (
    <div className="bg-white">
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 border-b border-black/5">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-0.5 bg-[#dc2626]" />
            <span className="text-sm font-medium text-[#dc2626] uppercase tracking-wider">
              FIKC
            </span>
          </div>
          <h1 className="text-5xl font-bold text-[#111111] mb-4">FIKC League Champions</h1>
          <p className="text-xl text-gray-500 max-w-2xl">
            Overall Division One and Division Two champions of the Forza Invitational
            Karate Cup, an inter-club league run across three events each season.
          </p>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="overflow-x-auto border border-black/5 rounded-2xl">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                FIKC Division One and Division Two league champions by year
              </caption>
              <thead>
                <tr className="bg-[#fafaf9] border-b border-black/5">
                  <th scope="col" className="px-5 py-3.5 font-semibold text-[#111111] whitespace-nowrap">
                    Year
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold text-[#111111]">
                    Division One
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold text-[#111111]">
                    Division Two
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const year = row.yearLabel ?? String(row.year)
                  return (
                    <tr key={year} className="border-b border-black/5 last:border-b-0">
                      <th scope="row" className="px-5 py-3.5 font-medium text-[#111111] whitespace-nowrap align-top">
                        {year}
                        {row.footnote ? (
                          <a href="#footnote-2023" className="text-[#dc2626] font-semibold ml-0.5" aria-label="2023 footnote">
                            *
                          </a>
                        ) : null}
                      </th>
                      <td className="px-5 py-3.5 text-gray-600 align-top">{formatChampionCell(row.divisionOne)}</td>
                      <td className="px-5 py-3.5 text-gray-600 align-top">{formatChampionCell(row.divisionTwo)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {footnotes.map((row) => (
            <p key={row.year} id="footnote-2023" className="text-sm text-gray-500 mt-6 leading-relaxed">
              * {row.footnote}
            </p>
          ))}

          <p className="text-sm text-gray-500 mt-4 leading-relaxed">{FIKC_2019_DIVISION_THREE_NOTE}</p>
          <p className="text-sm text-gray-500 mt-3 leading-relaxed">{FIKC_2026_NOTE}</p>
        </div>
      </section>
    </div>
  )
}
